# How to Set Up the Mobile App

This guide covers iOS and Android development setup for the React Native mobile app. The backend (API, database, Redis) must be running before the mobile app can function — follow [Getting Started](../tutorials/getting-started.md) first.

## Prerequisites

**All platforms:**
- Backend services running (API on port 3001, PostgreSQL, Redis)
- Node.js 22 LTS and pnpm 9.15+ (already installed if you followed Getting Started)

**iOS:**
- macOS (required for iOS development)
- Xcode 15+ (install from the Mac App Store)
- CocoaPods: `sudo gem install cocoapods`

**Android:**
- Android Studio with SDK Manager
- JDK 17 (`brew install openjdk@17` on macOS)
- Android SDK with API 34+ (install via Android Studio > SDK Manager)
- Android emulator or physical device

## Step 1: Install Dependencies

If you already ran `./scripts/setup.sh`, dependencies are installed. Otherwise:

```bash
pnpm install
```

## Step 2: Configure the API URL

> **Note**: Mobile auth is not yet implemented. The login and signup screens are stubs. Once implemented, the mobile app will use the same API auth endpoints (`/auth/login`, `/auth/register`) as the web apps.

Edit `apps/mobile/src/lib/api-client.ts` to set the correct API URL for your environment:

| Environment | API URL | Why |
|------------|---------|-----|
| iOS Simulator | `http://localhost:3001/api/v1` | Simulator shares the host network |
| Android Emulator | `http://10.0.2.2:3001/api/v1` | `10.0.2.2` is the emulator's alias for the host machine |
| Physical device | `http://<your-lan-ip>:3001/api/v1` | Device must be on the same Wi-Fi network. Find your IP with `ipconfig getifaddr en0` (macOS) |

## Step 3: Install iOS Pods

iOS requires CocoaPods dependencies to be installed:

```bash
cd apps/mobile/ios && pod install && cd -
```

This creates a `.xcworkspace` file. Always open the workspace (not the `.xcodeproj`) in Xcode.

## Step 4: Run the App

### iOS

```bash
pnpm --filter mobile ios
```

This builds the app and launches it in the iOS Simulator. To run on a specific simulator:

```bash
pnpm --filter mobile ios -- --simulator="iPhone 16"
```

### Android

Start an Android emulator from Android Studio first, then:

```bash
pnpm --filter mobile android
```

### Metro Bundler Only

To start just the Metro bundler (useful when building from Xcode or Android Studio directly):

```bash
pnpm --filter mobile start
```

## Troubleshooting

### "No bundle URL present" (iOS)

The Metro bundler is not running or not reachable.

1. Make sure Metro is running: `pnpm --filter mobile start`
2. In the Simulator, press `Cmd + D` and select **Reload**
3. If it persists, clean and rebuild:
   ```bash
   cd apps/mobile/ios && rm -rf build Pods && pod install && cd -
   pnpm --filter mobile ios
   ```

### "Unable to load script from assets" (Android)

The emulator cannot reach Metro on the host machine.

1. Run `adb reverse tcp:8081 tcp:8081` to forward the Metro port
2. Run `adb reverse tcp:3001 tcp:3001` to forward the API port
3. Reload the app

### CocoaPods Errors

```
CDN: trunk URL couldn't be downloaded
```

Update CocoaPods and clear the cache:

```bash
sudo gem install cocoapods
cd apps/mobile/ios && pod repo update && pod install && cd -
```

### Monorepo Resolution Errors

If you see errors about missing packages or unresolved workspace dependencies:

```bash
pnpm install --force
pnpm --filter mobile start --reset-cache
```

### Build Fails After Pulling New Changes

After pulling changes that modify native dependencies:

```bash
pnpm install
cd apps/mobile/ios && pod install && cd -
pnpm --filter mobile ios   # or android
```
