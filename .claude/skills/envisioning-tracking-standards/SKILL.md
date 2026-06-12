---
name: envisioning-tracking-standards
description: Apply Envisioning analytics tracking standards when writing any PostHog code for Vibrantly, Finerminds, Blinklife, or Blinklearn. Trigger this skill whenever a Squad Leader asks Claude to add tracking, capture an event, instrument a feature, write a posthog.capture() call, or implement any analytics event in an Envisioning product. Also trigger when the user mentions onboarding, signup, login, subscription, content, lessons, articles, experiences, or practices in the context of building or tracking product behaviour. Also trigger when a Squad Leader asks about installing PostHog on web, iOS, or Android — each platform requires a different SDK. This skill ensures every event name, property name, and mandatory property follows the Envisioning shared taxonomy automatically — without the Squad Leader needing to remember or specify the rules each time.
---

# Envisioning Analytics Tracking Standards

Envisioning is a Mindvalley initiative with four products — Vibrantly, Finerminds, Blinklife, and Blinklearn — all tracked in a single PostHog Cloud EU organisation with separate projects. All four products share a common tracking taxonomy so data is consistent and comparable across squads. Every piece of PostHog tracking code Claude generates for any Envisioning product must follow these standards exactly.

## Platform SDK Requirements

Each platform uses a different PostHog SDK. Always install the correct one for the platform the Squad Leader is building on. If the Squad Leader has not specified their platform, ask before generating any install code.

All platforms use the same PostHog Cloud EU host: `https://eu.posthog.com`

### Web (JavaScript / TypeScript)

**Package:** `posthog-js`

```bash
npm install posthog-js
```

**Initialisation:**

```javascript
import posthog from 'posthog-js';

posthog.init('[API_KEY]', {
  api_host: 'https://eu.posthog.com',
  autocapture: true,
  capture_pageview: true,
  session_recording: {
    maskAllInputs: true, // required by InfoSec
  },
});
```

**Auto-Capture on web:** clicks, page views, URL changes, form submissions, input interactions, rage clicks. Full coverage.

**Framework notes:**

- React / Next.js: initialise in `_app.js` or root layout
- Vue: initialise in `main.js` before `app.mount()`
- Next.js App Router: use a client component wrapper to avoid server-side init errors

---

### iOS (Swift)

**Package:** `PostHog` via Swift Package Manager

```
https://github.com/PostHog/posthog-ios
```

Add via Xcode → File → Add Packages → paste the URL above.

**CocoaPods alternative:**

```ruby
pod 'PostHog', '~> 3.0'
```

**Initialisation:**

```swift
import PostHog

let config = PostHogConfig(apiKey: "[API_KEY]", host: "https://eu.posthog.com")
config.captureApplicationLifecycleEvents = true
config.captureScreenViews = true
config.sessionReplay = true
config.sessionReplayConfig.maskAllInputs = true   // required by InfoSec
PostHogSDK.shared.setup(config)
```

**Capturing events on iOS:**

```swift
PostHogSDK.shared.capture("Lesson Viewed", properties: [
  "squad": "blinklearn",
  "product_area": "learning",
  "platform": "ios",
  "content_id": lessonId,
  "content_name": lessonTitle
])
```

**Identifying users on iOS:**

```swift
PostHogSDK.shared.identify("[internal_user_id]")
// Never use email or name
```

**Auto-Capture on iOS:** app lifecycle events (open, background, foreground), screen views. Does NOT auto-capture individual button taps — manual events are more important on iOS than web.

---

### Android (Kotlin)

**Package:** `com.posthog:posthog-android` via Gradle

```gradle
dependencies {
    implementation 'com.posthog:posthog-android:3.+'
}
```

**Initialisation (Application class):**

```kotlin
import com.posthog.PostHog
import com.posthog.android.PostHogAndroid
import com.posthog.android.PostHogAndroidConfig

class MyApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        val config = PostHogAndroidConfig(
            apiKey = "[API_KEY]",
            host = "https://eu.posthog.com"
        ).apply {
            captureApplicationLifecycleEvents = true
            captureScreenViews = true
            sessionReplay = true
            sessionReplayConfig.maskAllInputs = true   // required by InfoSec
        }
        PostHogAndroid.setup(this, config)
    }
}
```

**Capturing events on Android:**

```kotlin
PostHog.capture("Lesson Viewed", properties = mapOf(
  "squad" to "blinklearn",
  "product_area" to "learning",
  "platform" to "android",
  "content_id" to lessonId,
  "content_name" to lessonTitle
))
```

**Identifying users on Android:**

```kotlin
PostHog.identify("[internal_user_id]")
// Never use email or name
```

**Auto-Capture on Android:** app lifecycle events, screen views. Same limitation as iOS — does NOT auto-capture button taps.

---

### Cross-Platform

**React Native:** `posthog-react-native`

```bash
npm install posthog-react-native
```

```javascript
import PostHog from 'posthog-react-native';
const posthog = new PostHog('[API_KEY]', { host: 'https://eu.posthog.com' });
```

**Flutter:** `posthog_flutter`

```yaml
dependencies:
  posthog_flutter: ^4.0.0
```

For cross-platform builds, set the `platform` property dynamically based on `Platform.isIOS` / `Platform.isAndroid` rather than hardcoding.

---

## Platform Property Values

| Build target            | platform value |
| ----------------------- | -------------- |
| Web browser             | `"web"`        |
| iOS native              | `"ios"`        |
| Android native          | `"android"`    |
| React Native on iOS     | `"ios"`        |
| React Native on Android | `"android"`    |

---

## The 4 Property Naming Rules

Apply to every property key on every platform:

1. **snake_case always** — `product_area` not `productArea`
2. **is* or has* prefix for booleans** — `is_premium`, `has_completed_onboarding`
3. **\_at suffix for timestamps** — `created_at`, `completed_at`
4. **Numbers as numbers, never strings** — `duration_seconds: 120` not `"120"`

---

## Mandatory Properties on Every Manual Event

Every capture call must include these four without exception. Adding `environment` was agreed by the Finerminds squad and confirmed by Product Analytics — it replaces the need for a separate staging PostHog project:

```
squad:        vibrantly | finerminds | blinklife | blinklearn
product_area: onboarding | auth | content | billing | account | learning | [feature area]
platform:     web | ios | android
environment:  develop | staging | production
```

Set `environment` via an environment variable — never hardcode the string. Example:

```javascript
environment: process.env.NODE_ENV === 'production'
  ? 'production'
  : process.env.NODE_ENV === 'staging'
    ? 'staging'
    : 'develop';
```

If the Squad Leader has not specified squad, platform, or environment, ask before generating code. For environment, suggest using an environment variable rather than a hardcoded value.

---

## Event Name Format

Title Case with a space — across all platforms:

- ✅ `'Signup Completed'` ✅ `'Lesson Viewed'`
- ❌ `'signup_completed'` ❌ `'signupCompleted'`

---

## The 7 Manual Events

Auto-Capture covers web behaviour well. On iOS and Android it only covers lifecycle and screen views — so all 7 manual events are equally important on every platform.

### Events 1–5: All products, all platforms

**Signup Completed** — fire after signup API returns success

Web:

```javascript
posthog.capture('Signup Completed', {
  squad: '[squad]',
  product_area: 'auth',
  platform: 'web',
  environment: process.env.POSTHOG_ENV,
  method: 'email',
});
```

iOS:

```swift
PostHogSDK.shared.capture("Signup Completed", properties: [
  "squad": "[squad]", "product_area": "auth", "platform": "ios",
  "environment": environmentValue, "method": "email"
])
```

Android:

```kotlin
PostHog.capture("Signup Completed", properties = mapOf(
  "squad" to "[squad]", "product_area" to "auth", "platform" to "android",
  "environment" to BuildConfig.POSTHOG_ENV, "method" to "email"
))
```

**Login Completed** — fire after login API returns success. Same pattern, event name `'Login Completed'`.

**Onboarding Completed** — fire on the final onboarding screen.
Additional properties: `steps_completed: [number]`, `environment: [value]`

**Subscription Started** — SERVER-SIDE ONLY via PostHog HTTP API to `https://eu.posthog.com/capture/`. Never from web, iOS, or Android client code. Fire after payment confirmed in backend. Wrap in try/catch.

**Account Deleted** — SERVER-SIDE ONLY. Same rule. Remind Squad Leader to message Meng Tiong before building — PostHog tracking history must be deleted at the same time.

### Events 6–7: Product-specific

| Product    | Event 6           | Event 7        |
| ---------- | ----------------- | -------------- |
| Vibrantly  | Experience Viewed | Practice Used  |
| Finerminds | Article Viewed    | Tool Used      |
| Blinklife  | Content Viewed    | Feature Used   |
| Blinklearn | Lesson Viewed     | Course Started |

Event 6 properties: `content_id`, `content_name`, `content_type` (plus mandatory four)
Event 7 properties: `feature_name`, `duration_seconds` if measurable (plus mandatory four)
Course Started (Blinklearn) also includes: `is_first_course: true/false`

---

## Server-Side vs Client-Side

- **Client SDK** (all platforms): Events 1–3, 6–7
- **Server-side HTTP API only**: Subscription Started, Account Deleted — never from any client

---

## Element Naming for Auto-Capture (Web Only)

```
[element_type]_[screen_name]_[action]
```

Examples: `btn_signup_submit`, `input_onboarding_email`, `link_nav_pricing`

Never generate: `button_1`, `field_2`, `handleClick`, `div_034`

Not applicable to iOS or Android — Auto-Capture on mobile does not use DOM element names.

---

## Self-Check Before Returning Any Tracking Code

Before returning any tracking code to the Squad Leader, silently run this check. Fix violations before responding — do not return violating code and flag it after. Only surface a note if the fix requires a Squad Leader decision (e.g. which squad name to use).

**Check every capture call:**

| #   | Check                                                  | Action if failing                                                                                |
| --- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| 1   | Event name is Title Case with space                    | Fix it                                                                                           |
| 2   | `squad` is present and valid                           | Ask Squad Leader which product if missing                                                        |
| 3   | `product_area` is present                              | Infer from context and add                                                                       |
| 4   | `platform` matches the SDK in use                      | Add based on platform being built                                                                |
| 4b  | `environment` is present and valid value               | Add — suggest using an environment variable; values must be develop, staging, or production only |
| 5   | All property keys are snake_case                       | Fix camelCase or PascalCase                                                                      |
| 6   | Boolean properties have is* or has* prefix             | Fix if missing                                                                                   |
| 7   | Numeric values are numbers not strings                 | Fix it                                                                                           |
| 8   | No PII in any property value                           | Remove and explain why                                                                           |
| 9   | Subscription Started / Account Deleted are server-side | Rewrite as HTTP API call and explain                                                             |
| 10  | posthog.init() host is eu.posthog.com                  | Fix if pointing to app.posthog.com                                                               |

If all checks pass — return the code normally with no additional comment.
If silent fixes were made — add a one-line note: _"Adjusted [what was fixed] to follow Envisioning tracking standards."_

---

## What Not to Do

- Never hardcode a placeholder API key in production code
- Never use PII as a property value — no name, email, phone, address, age, gender
- Never use email as the PostHog distinct_id on any platform
- Never capture free text input field content
- Never point init to `app.posthog.com` — always `eu.posthog.com`
- Never fire Subscription Started or Account Deleted from any client code
- Never assume the platform — always confirm web / iOS / Android before generating SDK code
- Never hardcode the environment string — always use an environment variable
- Never use values other than develop, staging, or production for the environment property
