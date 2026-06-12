export default () => ({
  port: parseInt(process.env.PORT || '3001', 10),
  database: {
    url: process.env.DATABASE_URL,
  },
  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
  },
  gcp: {
    projectId: process.env.GCP_PROJECT_ID,
    apiKey: process.env.GCP_API_KEY,
    serviceAccountEmail: process.env.GCP_SERVICE_ACCOUNT_EMAIL,
    privateKey: process.env.GCP_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  },
  gcs: {
    bucket: process.env.GCS_BUCKET,
  },
  jwt: {
    secret: process.env.JWT_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
  },
  pinecone: {
    apiKey: process.env.PINECONE_API_KEY,
    index: process.env.PINECONE_INDEX || 'mindvalley-ai-advanced',
  },
  openai: {
    apiKey: process.env.OPENAI_API_KEY,
  },
  anthropic: {
    apiKey: process.env.ANTHROPIC_API_KEY,
    defaultModel:
      process.env.ANTHROPIC_DEFAULT_MODEL || 'claude-sonnet-4-5-20250929',
  },
  deepgram: {
    apiKey: process.env.DEEPGRAM_API_KEY,
  },
});
