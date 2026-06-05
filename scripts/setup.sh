#!/bin/bash
#
# Usage: source scripts/setup.sh
#
# This script must be sourced (not executed) so that nvm, Node, and
# environment changes persist in your terminal session.

# Re-invoke via source if the script was executed directly
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
  echo "Re-running with 'source' so environment changes persist..."
  # shellcheck disable=SC1090
  source "${BASH_SOURCE[0]}"
  return 0 2>/dev/null || exit 0
fi

# Wrap everything in a function so 'return' works for early exits
# without closing the user's shell
_mindvalley_setup() {
  echo "Setting up Mindvalley AI Advanced..."

  # Check prerequisites
  command -v docker >/dev/null 2>&1 || { echo "Docker is required. Install Docker Desktop."; return 1; }

  # --- Personalize .wukong.toml on first run ---
  # The base template ships with {{PROJECT_NAME}} placeholders so that any
  # repo cloned/templated from it gets its own Wukong app + secret namespace
  # without manual editing. Idempotent: skipped if the placeholder is gone.
  if [ -f ".wukong.toml" ] && grep -q '{{PROJECT_NAME}}' ".wukong.toml"; then
    local PROJECT_NAME
    # Prefer the GitHub repo name from the git remote (survives directory renames)
    PROJECT_NAME=$(git config --get remote.origin.url 2>/dev/null \
      | sed -E 's|\.git$||; s|.*[/:]([^/]+)$|\1|')
    # Fall back to the working directory name
    [ -z "$PROJECT_NAME" ] && PROJECT_NAME=$(basename "$(pwd)")
    sed -i '' "s|{{PROJECT_NAME}}|${PROJECT_NAME}|g" ".wukong.toml"
    echo "Personalized .wukong.toml with project name: ${PROJECT_NAME}"
    echo "  Verify the Wukong app and secret namespace 'env-${PROJECT_NAME}' exist before running 'wukong dev config pull'."
  fi

  # Install nvm if not present
  export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
  if [ ! -s "$NVM_DIR/nvm.sh" ]; then
    echo "Installing nvm..."
    curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
  fi
  # shellcheck source=/dev/null
  . "$NVM_DIR/nvm.sh"

  # Ensure Node 22 LTS is installed and active
  local REQUIRED_NODE_MAJOR=22
  local CURRENT_NODE_MAJOR
  CURRENT_NODE_MAJOR=$(node --version 2>/dev/null | sed 's/v\([0-9]*\).*/\1/' || echo "0")
  if [ "$CURRENT_NODE_MAJOR" != "$REQUIRED_NODE_MAJOR" ]; then
    echo "Switching to Node ${REQUIRED_NODE_MAJOR} LTS..."
    nvm install "$REQUIRED_NODE_MAJOR" --lts
    nvm use "$REQUIRED_NODE_MAJOR"
  fi

  command -v pnpm >/dev/null 2>&1 || { echo "Installing pnpm..."; npm install -g pnpm@9.15.4; }

  # Auto-install CLI tools via Homebrew
  if command -v brew >/dev/null 2>&1; then
    if ! command -v gcloud >/dev/null 2>&1; then
      echo "Installing Google Cloud CLI..."
      brew install --cask google-cloud-sdk
    fi
    if ! command -v psql >/dev/null 2>&1; then
      echo "Installing psql (PostgreSQL client)..."
      brew install libpq
      brew link --force libpq
    fi
    if ! command -v redis-cli >/dev/null 2>&1; then
      echo "Installing redis-cli..."
      brew install redis
    fi
  else
    command -v gcloud >/dev/null 2>&1 || echo "Warning: gcloud not found. Install Homebrew, then run: brew install --cask google-cloud-sdk"
    command -v psql >/dev/null 2>&1 || echo "Warning: psql not found. Install Homebrew, then run: brew install libpq && brew link --force libpq"
    command -v redis-cli >/dev/null 2>&1 || echo "Warning: redis-cli not found. Install Homebrew, then run: brew install redis"
  fi

  # Authenticate with GCP for Application Default Credentials
  if command -v gcloud >/dev/null 2>&1; then
    if [ ! -f "$HOME/.config/gcloud/application_default_credentials.json" ]; then
      echo ""
      echo "Logging in to Google Cloud (opens browser)..."
      gcloud auth application-default login
    fi
  else
    echo "Warning: gcloud not found — skipping ADC login. Auth endpoints will not work."
  fi

  # --- Port conflict detection ---

  # Check if a port is in use. Returns 0 if in use, 1 if free.
  port_in_use() {
    lsof -iTCP:"$1" -sTCP:LISTEN -t >/dev/null 2>&1
  }

  # Find the next available port starting from the given default.
  find_available_port() {
    local port=$1
    while port_in_use "$port"; do
      port=$((port + 1))
    done
    echo "$port"
  }

  # Resolve ports — reuse existing docker/.env if present, otherwise auto-detect
  echo ""
  echo "Checking port availability..."

  local POSTGRES_HOST_PORT REDIS_HOST_PORT API_HOST_PORT

  if [ -f "docker/.env" ]; then
    # shellcheck source=/dev/null
    source "docker/.env"
    POSTGRES_HOST_PORT="${POSTGRES_HOST_PORT:-5432}"
    REDIS_HOST_PORT="${REDIS_HOST_PORT:-6379}"
    API_HOST_PORT="${API_HOST_PORT:-3001}"
    echo "docker/.env exists — using configured ports (postgres=${POSTGRES_HOST_PORT}, redis=${REDIS_HOST_PORT}, api=${API_HOST_PORT})"
  else
    POSTGRES_HOST_PORT=$(find_available_port 5432)
    REDIS_HOST_PORT=$(find_available_port 6379)
    API_HOST_PORT=$(find_available_port 3001)

    if [ "$POSTGRES_HOST_PORT" != "5432" ]; then
      echo "  PostgreSQL: ${POSTGRES_HOST_PORT} (5432 in use)"
    fi
    if [ "$REDIS_HOST_PORT" != "6379" ]; then
      echo "  Redis: ${REDIS_HOST_PORT} (6379 in use)"
    fi
    if [ "$API_HOST_PORT" != "3001" ]; then
      echo "  API: ${API_HOST_PORT} (3001 in use)"
    fi
  fi

  # Install dependencies
  echo ""
  echo "Installing dependencies..."
  pnpm install || { echo "pnpm install failed"; return 1; }

  # --- Generate config files ---

  # docker/.env
  if [ ! -f "docker/.env" ]; then
    local PROJECT_NAME
    PROJECT_NAME=$(basename "$(pwd)")
    cat > "docker/.env" <<EOF
COMPOSE_PROJECT_NAME=${PROJECT_NAME}
POSTGRES_HOST_PORT=${POSTGRES_HOST_PORT}
REDIS_HOST_PORT=${REDIS_HOST_PORT}
API_HOST_PORT=${API_HOST_PORT}
WEB_HOST_PORT=3000
ADMIN_HOST_PORT=3002
EOF
    echo "Created docker/.env (ports: postgres=${POSTGRES_HOST_PORT}, redis=${REDIS_HOST_PORT}, api=${API_HOST_PORT})"
  fi

  # apps/api/.env.local
  if [ ! -f "apps/api/.env.local" ]; then
    cat > "apps/api/.env.local" <<EOF
# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:${POSTGRES_HOST_PORT}/mindvalley_ai_advanced?schema=public

# Redis
REDIS_URL=redis://localhost:${REDIS_HOST_PORT}

# Google Cloud Identity Platform
GCP_PROJECT_ID=mv-dev-ai-identity
GCP_SERVICE_ACCOUNT_EMAIL=firebase-adminsdk-fbsvc@mv-dev-ai-identity.iam.gserviceaccount.com
GCP_API_KEY=AIzaSyBh7TIezp19wBhE2vs9x6QHCb8UPRWjbTE
# GCP_PRIVATE_KEY — optional for local dev. Use \`gcloud auth application-default login\` instead.
# GCP_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nyour-private-key\n-----END PRIVATE KEY-----\n"

# JWT (shared dev values — do not use in production)
JWT_SECRET=dev-jwt-secret-do-not-use-in-production!!
JWT_REFRESH_SECRET=dev-jwt-refresh-do-not-use-in-prod!!

# Pinecone
PINECONE_API_KEY=your-pinecone-api-key
PINECONE_INDEX=mindvalley-ai-advanced

# OpenAI (for embeddings)
OPENAI_API_KEY=your-openai-api-key

# App
PORT=${API_HOST_PORT}
NODE_ENV=development

# E2E Testing
E2E_TEST_API_KEY=your-e2e-test-api-key
EOF
    echo "Created apps/api/.env.local"
  else
    echo "apps/api/.env.local exists, skipping"
  fi

  # apps/web/.env.local
  if [ ! -f "apps/web/.env.local" ]; then
    cat > "apps/web/.env.local" <<EOF
NEXT_PUBLIC_API_URL=http://localhost:${API_HOST_PORT}/api/v1
NEXT_PUBLIC_GOOGLE_CLIENT_ID=450534137872-fi85li32d86n6of5d87mgv7cfum6qcrh.apps.googleusercontent.com

# E2E Testing
E2E_TEST_API_KEY=your-e2e-test-api-key
EOF
    echo "Created apps/web/.env.local"
  else
    echo "apps/web/.env.local exists, skipping"
  fi

  # apps/admin/.env.local
  if [ ! -f "apps/admin/.env.local" ]; then
    cat > "apps/admin/.env.local" <<EOF
NEXT_PUBLIC_API_URL=http://localhost:${API_HOST_PORT}/api/v1

# E2E Testing
E2E_TEST_API_KEY=your-e2e-test-api-key
EOF
    echo "Created apps/admin/.env.local"
  else
    echo "apps/admin/.env.local exists, skipping"
  fi

  # --- Patch stale env values in existing env files ---
  # Older versions of this script used placeholder values for keys that now
  # have known shared dev values. Detect and fix them automatically.

  # Prompt for an optional key. Updates the key in all given files.
  prompt_env_key() {
    local key=$1 description=$2
    shift 2
    local files=("$@")
    local needs_prompt=false
    for f in "${files[@]}"; do
      if grep -q "^${key}=your-" "$f" 2>/dev/null; then
        needs_prompt=true
        break
      fi
    done
    [ "$needs_prompt" = false ] && return 0
    echo ""
    echo "$description"
    read -rp "${key} (press Enter to skip): " value
    if [ -n "$value" ]; then
      for f in "${files[@]}"; do
        if grep -q "^${key}=" "$f" 2>/dev/null; then
          sed -i '' "s|^${key}=.*|${key}=${value}|" "$f"
        fi
      done
    fi
  }

  local api_env="apps/api/.env.local"
  if [ -f "$api_env" ]; then
    local patched=false

    # GCP_PROJECT_ID: replace placeholder
    if grep -q '^GCP_PROJECT_ID=your-' "$api_env"; then
      sed -i '' 's|^GCP_PROJECT_ID=.*|GCP_PROJECT_ID=mv-dev-ai-identity|' "$api_env"
      patched=true
    fi

    # GCP_CLIENT_EMAIL → GCP_SERVICE_ACCOUNT_EMAIL: rename key and set dev value
    if grep -q '^GCP_CLIENT_EMAIL=' "$api_env"; then
      sed -i '' 's|^GCP_CLIENT_EMAIL=.*|GCP_SERVICE_ACCOUNT_EMAIL=firebase-adminsdk-fbsvc@mv-dev-ai-identity.iam.gserviceaccount.com|' "$api_env"
      patched=true
    fi

    # GCP_PRIVATE_KEY: remove active line (ADC handles auth in local dev)
    if grep -q '^GCP_PRIVATE_KEY=' "$api_env"; then
      sed -i '' '/^GCP_PRIVATE_KEY=/d' "$api_env"
      patched=true
    fi

    # JWT_SECRET: replace placeholder with shared dev value
    if grep -q '^JWT_SECRET=your-' "$api_env"; then
      sed -i '' 's|^JWT_SECRET=.*|JWT_SECRET=dev-jwt-secret-do-not-use-in-production!!|' "$api_env"
      patched=true
    fi

    # JWT_REFRESH_SECRET: replace placeholder with shared dev value
    if grep -q '^JWT_REFRESH_SECRET=your-' "$api_env"; then
      sed -i '' 's|^JWT_REFRESH_SECRET=.*|JWT_REFRESH_SECRET=dev-jwt-refresh-do-not-use-in-prod!!|' "$api_env"
      patched=true
    fi

    if [ "$patched" = true ]; then
      echo "Updated stale placeholder values in $api_env"
    fi
  fi

  # Prompt for user-specific keys that still have placeholder values
  prompt_env_key "PINECONE_API_KEY" \
    "Pinecone API key (for document search — skip if not needed):" \
    "apps/api/.env.local"

  prompt_env_key "OPENAI_API_KEY" \
    "OpenAI API key (for embeddings — skip if not needed):" \
    "apps/api/.env.local"

  prompt_env_key "E2E_TEST_API_KEY" \
    "E2E test API key (skip if not running E2E tests):" \
    "apps/api/.env.local" "apps/web/.env.local" "apps/admin/.env.local"

  # Start Docker infrastructure if not already running
  if ! pg_isready -h localhost -p "$POSTGRES_HOST_PORT" > /dev/null 2>&1 || ! redis-cli -h localhost -p "$REDIS_HOST_PORT" ping > /dev/null 2>&1; then
    echo ""
    echo "Starting Docker infrastructure (PostgreSQL + Redis)..."
    docker compose -f docker/docker-compose.yml up -d postgres redis
    echo "Waiting for services to be healthy..."
    until pg_isready -h localhost -p "$POSTGRES_HOST_PORT" > /dev/null 2>&1; do sleep 1; done
    until redis-cli -h localhost -p "$REDIS_HOST_PORT" ping > /dev/null 2>&1; do sleep 1; done
    echo "Docker infrastructure ready."
  fi

  # Set DATABASE_URL for Prisma commands if not already set
  export DATABASE_URL="${DATABASE_URL:-postgresql://postgres:postgres@localhost:${POSTGRES_HOST_PORT}/mindvalley_ai_advanced?schema=public}"

  # Generate Prisma client
  echo ""
  echo "Generating Prisma client..."
  pnpm --filter @mindvalley-ai-advanced/database db:generate || { echo "Prisma generate failed"; return 1; }

  # Run migrations
  echo "Running database migrations..."
  pnpm --filter @mindvalley-ai-advanced/database db:migrate || { echo "Database migration failed"; return 1; }
  echo "Seeding database..."
  pnpm --filter @mindvalley-ai-advanced/database db:seed || { echo "Database seeding failed"; return 1; }

  echo ""
  echo "Setup complete!"
  echo "  Node:       $(node --version)"
  echo "  PostgreSQL: localhost:${POSTGRES_HOST_PORT}"
  echo "  Redis:      localhost:${REDIS_HOST_PORT}"
  echo "  API:        localhost:${API_HOST_PORT}"
  echo ""
  echo "Run 'pnpm dev' to start all services."

  # Clean up helper functions
  unset -f port_in_use find_available_port prompt_env_key
}

_mindvalley_setup
unset -f _mindvalley_setup
