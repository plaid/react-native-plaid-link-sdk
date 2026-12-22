# RELEASES

## Unreleased

### Changes

- Adds `addPendingLinkResultListener` and `getPendingLinkResult` so an Android
  app can recover a Link result that finished after the system killed and
  restarted the app, for example during an OAuth bank login. The result
  previously reached the native module with no JavaScript listener and was
  dropped ([#1046](https://github.com/plaid/react-native-plaid-link-sdk/issues/1046)).
  Sessions that complete normally are unchanged. Both functions are no-ops on
  iOS.
- No changes to the bundled native SDKs.

## LinkKit V13.7.0 — 2026-12-08

### Changes

- Ships a `Package.swift` so Expo SDK 58 apps that opt into Swift Package
  Manager with `experiments.swiftPackageManager` can build and link the SDK.
  The manifest links the vendored `LinkKit.xcframework` that CocoaPods builds
  already use, so CocoaPods integrations are unchanged
  ([#1037](https://github.com/plaid/react-native-plaid-link-sdk/issues/1037)).
  The manifest declares iOS 16.4, Expo SDK 58's floor; the CocoaPods path still
  supports iOS 15.1. On Xcode 26, Swift Package Manager builds also need the
  Expo plugin fix from [expo/expo#54961](https://github.com/expo/expo/pull/54961)
  once it is released.
- Adds a manifest test, a packaging check, and an advisory CI job that builds an
  Expo 58 app through Swift Package Manager and verifies LinkKit is linked and
  embedded.
- No changes to the bundled native SDKs or to the JavaScript API.

### Android

Android SDK [6.4.0](https://github.com/plaid/plaid-link-android/releases/tag/v6.4.0)

### iOS

iOS SDK [7.5.0](https://github.com/plaid/plaid-link-ios/releases/tag/7.5.0)

## LinkKit V13.6.0 — 2026-12-01

### Changes

- Updates the bundled iOS SDK to LinkKit 7.5.0:
  - Improvements to the credentials entry experience.
  - Accessibility updates.
- No changes to the Android SDK or to the JavaScript API.

### Android

Android SDK [6.4.0](https://github.com/plaid/plaid-link-android/releases/tag/v6.4.0)

### iOS

iOS SDK [7.5.0](https://github.com/plaid/plaid-link-ios/releases/tag/7.5.0)

## LinkKit V13.5.0 — 2026-11-12

### Changes

- Updates the bundled iOS SDK to LinkKit 7.4.0, picking up 7.3.0, 7.3.1 and
  7.4.0:
  - FinanceKit syncs now report outcomes that previously completed silently
    or never called back. `syncFinanceKit` rejects with the new error codes
    `NO_ACCOUNTS` (Apple shared no accounts with your app), `SYNC_FAILED`
    (any other error the server reports at the end of a sync),
    `PERMISSION_NOT_REQUESTED` (`requestAuthorizationIfNeeded: false` on a
    device where the user was never asked; previously `PERMISSION_ACCESS_ERROR`),
    `DATA_UNAVAILABLE` (this device, region or OS version cannot provide Wallet
    data; previously a permission error or a crash), `CHANNEL_CLOSED` (the
    server closed the sync before it completed) and `SYNC_TIMED_OUT` (iOS was
    about to suspend the app, or an hour passed, before the sync finished).
    `FinanceKitErrorType` gains the matching values 5 through 10, numbered the
    same as LinkKit's Objective-C `PLKPlaidFinanceKitError`.
  - A FinanceKit sync holds an iOS background task once any permission prompt
    is answered, so a sync the user started on screen keeps running for the
    roughly 30 seconds iOS grants after they leave your app.
  - When the user leaves Apple's FinanceKit permission sheet without choosing,
    Link asks once more instead of treating it as a denial.
  - Adds `LinkEventViewName.INSTITUTION_LOGIN_INSTRUCTIONS`, sent when Link
    shows an institution's login instructions.
  - LinkKit debug symbols are published as `LinkKit.dSYMs.zip` on each
    [plaid-link-ios release](https://github.com/plaid/plaid-link-ios/releases),
    so crashes inside LinkKit can be symbolicated.
- Updates Android integration to `com.plaid.link:sdk-core:6.4.0`:
  - Android now reports the `LinkEventName` values
    `SELECT_DENYLISTED_INSTITUTION`, `SELECT_FALLBACK_ROUTING_INSTITUTION`
    and `SELECT_REMEMBER_ME_DUPLICATE_INSTITUTION`, and the
    `LinkEventViewName` value `INSTITUTION_LOGIN_INSTRUCTIONS`, by name.
    Older Android SDKs delivered them as `UNKNOWN` with the raw name.
  - The Android SDK no longer depends on AppCompat, so Compose-only apps no
    longer need `androidx.appcompat` to use Link.
  - Removes the unused `READ_BASIC_PHONE_STATE` permission from the Android
    SDK manifest.
- Adds `getFinanceKitStatus()`, which resolves a `FinanceKitStatus`
  (`AUTHORIZED`, `NOT_DETERMINED`, `DENIED`, `UNAVAILABLE` or `UNKNOWN`)
  describing whether the app can read the user's Apple Wallet data through
  FinanceKit, without starting a sync or prompting the user. It wraps LinkKit
  7.4.0's `PlaidFinanceKit.status()`, requires iOS 17.4 or later and the same
  FinanceKit entitlement as `syncFinanceKit`, rejects with
  `UNSUPPORTED_IOS_VERSION` on earlier iOS, and throws on Android.
- JavaScript API changes are additive only: `getFinanceKitStatus`,
  `FinanceKitStatus`, the new `FinanceKitErrorType` values and
  `LinkEventViewName.INSTITUTION_LOGIN_INSTRUCTIONS`. Existing values are
  unchanged.

### Android

Android SDK [6.4.0](https://github.com/plaid/plaid-link-android/releases/tag/v6.4.0)

### iOS

iOS SDK [7.4.0](https://github.com/plaid/plaid-link-ios/releases/tag/7.4.0)

## LinkKit V13.4.1 — 2026-10-21

### Changes

- Updates the bundled iOS SDK to LinkKit 7.2.3, which fixes a crash
  (`EXC_BAD_ACCESS`) that could occur shortly after the app returned to the
  foreground while Link was open, such as after OAuth, and fixes the Layer
  background gradient covering only part of the screen when Link's view
  changes size after it loads, such as on iPhone Duo or after rotation.
- Updates Android integration to `com.plaid.link:sdk-core:6.3.1`, which fixes
  a race condition that showed a blank white screen after returning from a
  financial institution's OAuth login.
- Picks up security updates on iOS.
- No changes to the JavaScript API.

### Android

Android SDK [6.3.1](https://github.com/plaid/plaid-link-android/releases/tag/v6.3.1)

### iOS

iOS SDK [7.2.3](https://github.com/plaid/plaid-link-ios/releases/tag/7.2.3)

## LinkKit V13.4.0 — 2026-10-14

### Changes

- Updates the bundled iOS SDK to LinkKit 7.2.2, which fixes Link opening at
  the size the window had when the session was created. Unfolding an iPhone
  Duo or resizing an iPad multitasking window before opening Link no longer
  leaves it in a column at the old width.
- Picks up LinkKit 7.2.1, which fixes a crash affecting Layer customers on
  iOS.
- Updates Android integration to `com.plaid.link:sdk-core:6.3.0`, which adds
  automatic session handoff for Embedded Link and fixes password-manager
  autofill on the Link credentials screen when the password manager requires
  unlock or confirmation before filling.
- No changes to the JavaScript API.

### Android

Android SDK [6.3.0](https://github.com/plaid/plaid-link-android/releases/tag/v6.3.0)

### iOS

iOS SDK [7.2.2](https://github.com/plaid/plaid-link-ios/releases/tag/7.2.2)

## LinkKit V13.3.0 — 2026-09-23

### Changes

- Updates the bundled iOS SDK to LinkKit 7.2.0, which adds automatic session
  handoff for Embedded Link and delivers the Embedded Link start-failure
  `onExit` callback on the main thread.
- **Safari Web Inspector can no longer attach to production Link sessions on
  iOS.** WebView inspection is now limited to Sandbox. Debug your integration
  against a Sandbox link token.
- Updates Android integration to `com.plaid.link:sdk-core:6.2.2`, which fixes a
  static-initialization crash in `LinkAccountVerificationStatus` and other
  public sealed classes when an activity is restored after the app's process
  was killed.
- `onLoad` now fires on Android for sessions whose WebView is not
  eager-started.
- Picks up security updates on both platforms.
- No changes to the JavaScript API.

### Android

Android SDK [6.2.2](https://github.com/plaid/plaid-link-android/releases/tag/v6.2.2)

### iOS

iOS SDK [7.2.0](https://github.com/plaid/plaid-link-ios/releases/tag/7.2.0)

## LinkKit V13.2.0 — 2026-09-15

### Changes

- Updates Android integration to `com.plaid.link:sdk-core:6.2.1`, which narrows
  the SDK's consumer ProGuard rules from a blanket `-keep` to `-keepnames`. R8
  can now shrink and optimize Plaid SDK code in minified apps while keeping
  stack traces readable.
- Lowers the minimum supported Android version to API level 25 (Android 7.1),
  down from API level 26 (Android 8.0), through the Android SDK update.
- Picks up Android fixes for a white screen when connecting a second OAuth
  institution in the same Link session, and for `income_verification` document
  uploads through the WebView file chooser.
- Updates the bundled iOS SDK to LinkKit 7.1.2, which fixes `onLoad` not being
  called for Identity Verification sessions and corrects an invalid purpose
  value in the privacy manifest.
- No changes to the JavaScript API.

### Android

Android SDK [6.2.1](https://github.com/plaid/plaid-link-android/releases/tag/v6.2.1)

### iOS

iOS SDK [7.1.2](https://github.com/plaid/plaid-link-ios/releases/tag/7.1.2)

## LinkKit V13.1.0 — 2026-08-31

### Changes

- Adds deprecated migration diagnostics for the removed `create`, `open`, and
  `EmbeddedLinkView` APIs. TypeScript and JavaScript errors now identify the
  corresponding v13 session API instead of suggesting an incorrect default
  import.
- Adds a named `sdkVersion` export and deprecates the raw native-module default
  export. The default export remains available in v13 for compatibility.
- Adds packaged guidance for AI coding agents and expands troubleshooting for
  integrations generated from pre-v13 API knowledge.
- Adds packed-package TypeScript regression coverage for supported v13 APIs and
  removed-API diagnostics.
- Leaves Android integration unchanged at `com.plaid.link:sdk-core:6.1.0`.
- Leaves the bundled iOS SDK unchanged at LinkKit 7.1.0.

### Android

Android SDK [6.1.0](https://github.com/plaid/plaid-link-android/releases/tag/v6.1.0)

### iOS

iOS SDK [7.1.0](https://github.com/plaid/plaid-link-ios/releases/tag/7.1.0)

## LinkKit V13.0.5 — 2026-08-28

### Changes

- Adds an explicit Identity Verification session API that creates and returns
  the native Link session without waiting for an `onLoad` callback.
- Leaves the existing `createPlaidLinkSession` behavior unchanged.
- Leaves Android integration unchanged at `com.plaid.link:sdk-core:6.1.0`.
- Leaves the bundled iOS SDK unchanged at LinkKit 7.1.0.

### Android

Android SDK [6.1.0](https://github.com/plaid/plaid-link-android/releases/tag/v6.1.0)

### iOS

iOS SDK [7.1.0](https://github.com/plaid/plaid-link-ios/releases/tag/7.1.0)

## LinkKit V13.0.4 — 2026-08-04

### Changes

- Updates the bundled iOS SDK to LinkKit 7.1.0.
- Fixes multi-item Link flows where an early `HANDOFF` event could dismiss Link
  before success completion.
- Preserves post-success `HANDOFF` event delivery to React Native `onEvent`
  callbacks.
- Leaves Android integration unchanged at `com.plaid.link:sdk-core:6.1.0`.

### Android

Android SDK [6.1.0](https://github.com/plaid/plaid-link-android/releases/tag/v6.1.0)

### iOS

iOS SDK [7.1.0](https://github.com/plaid/plaid-link-ios/releases/tag/7.1.0)

## LinkKit V13.0.3 — 2026-07-21

### Changes

- Updates the bundled iOS SDK to LinkKit 7.0.4.
- Updates Android integration to `com.plaid.link:sdk-core:6.1.0`.

### Android

Android SDK [6.1.0](https://github.com/plaid/plaid-link-android/releases/tag/v6.1.0)

### iOS

iOS SDK [7.0.4](https://github.com/plaid/plaid-link-ios/releases/tag/7.0.4)

## LinkKit V13.0.2 — 2026-07-01

### Changes

- Updates the bundled iOS SDK to LinkKit 7.0.1, which restores native React
  Native wrapper detection for v13 apps.
- Restores Android manifest metadata so the native Android SDK reports React
  Native wrapper usage instead of plain Android.

### Android

Android SDK [6.0.0](https://github.com/plaid/plaid-link-android)

### Additions

- Adds native session APIs for Standard Link, Layer, and Headless Link.
- Adds Embedded Search continuation support.
- Adds Layer submit support.

### Changes

- Updates Android integration to `com.plaid.link:sdk-core:6.0.0`.

### Removals

- Removes the legacy React Native Android bridge implementation.

#### Requirements

| Name           | Version                            |
| -------------- | ---------------------------------- |
| Android Studio | 4.0+                               |
| Kotlin         | 1.9.25+ (Kotlin integrations only) |

### iOS

iOS SDK [7.0.1](https://github.com/plaid/plaid-link-ios/releases/tag/7.0.1)

### Changes

- Fix React Native Version Parsing

#### Requirements

| Name  | Version   |
| ----- | --------- |
| Xcode | >= 16.1.0 |
| iOS   | >= 15.0   |

## LinkKit V13.0.1 — 2026-06-30

### Changes

- Fixes Expo SDK 56 iOS prebuild failures caused by the npm-packed
  `LinkKit.xcframework` including an unsupported Mac Catalyst slice whose
  framework symlinks were not preserved during packaging.
- Ships an iOS-only `LinkKit.xcframework` with supported device and simulator
  slices.
- Adds package and CI validation for LinkKit XCFramework slices, signatures, and
  Expo SDK 56 iOS prebuild compatibility.

## LinkKit V13.0.0 — 2026-06-26

#### Requirements

This SDK now works with any supported version of React Native that supports Expo
Modules. Expo Go is not supported because Plaid Link requires custom native
code; Expo apps should use a development build or another custom native runtime.

### Changes

- Rebuilds the React Native SDK on Expo Modules.
- Replaces the legacy global `create`, `open`, `submit`, `openLink`,
  `PlaidLink`, and `usePlaidEmitter` APIs with session objects:
  `createPlaidLinkSession`, `createPlaidLayerSession`, and
  `createPlaidHeadlessSession`.
- Removes the global `destroy` function. Each v13 flow is a discrete session
  object, so create a new session instead of clearing and reusing one.
- Removes the iOS-only global `dismissLink` function; Link is dismissed when
  the user completes or exits the flow.
- Removes the `logLevel` and `noLoadingState` configuration options and the
  `LinkLogLevel` enum. `noLoadingState` is superseded by
  `createPlaidHeadlessSession`.
- Adds `PlaidEmbeddedSearchView` for Embedded Search on iOS and Android.
- Adds Headless Link support through `createPlaidHeadlessSession`.
- Updates Layer to use `createPlaidLayerSession`, `session.open()`, and
  `session.submit({ phoneNumber, dateOfBirth, params })`.
- Updates `syncFinanceKit` to a promise API. FinanceKit remains iOS-only and
  rejects on Android.
- Uses `metadataJson` as the canonical callback metadata field. Update stale
  `metadata_json` references from v11 or v12 TypeScript code.
- Removes `errorDisplayMessage` from `LinkError`; use `displayMessage`.
- Renames `LinkAccountSubtypeInvestment.SIIP` to
  `LinkAccountSubtypeInvestment.SIPP`.
- Publishes JavaScript and TypeScript entrypoints from `build/index.js` and
  `build/index.d.ts`.
- Ships the bundled iOS `LinkKit.xcframework` in the npm package because
  LinkKit 7 no longer supports CocoaPods distribution. This intentionally
  increases the npm tarball size compared with v12.
- Excludes generated example projects, coverage output, and stale `dist` output
  from the npm package.
- Adds CI package sanity checks to verify package entrypoints and packed npm
  contents.
- Aligns iOS fallback `onExit` payloads with the public React Native callback
  contract by emitting `{ error, metadata }`.
- Adds callback contract tests to catch iOS, Android, or TypeScript payload
  shape drift.

For detailed migration examples, see
[V13_MIGRATION_GUIDE.md](./V13_MIGRATION_GUIDE.md).

### Android

Android SDK [6.0.0](https://github.com/plaid/plaid-link-android)

### Additions

- Adds native session APIs for Standard Link, Layer, and Headless Link.
- Adds Embedded Search continuation support.
- Adds Layer submit support.

### Changes

- Updates Android integration to `com.plaid.link:sdk-core:6.0.0`.

### Removals

- Removes the legacy React Native Android bridge implementation.

#### Requirements

| Name           | Version                            |
| -------------- | ---------------------------------- |
| Android Studio | 4.0+                               |
| Kotlin         | 1.9.25+ (Kotlin integrations only) |

### iOS

iOS SDK [7.0.0](https://github.com/plaid/plaid-link-ios/releases/tag/7.0.0)

### Changes

- Updates to LinkKit 7.0.0.
- Uses the new session-based LinkKit APIs for Standard Link, Layer, Headless
  Link, and Embedded Search.
- Uses the modernized FinanceKit sync API.
- Bundles `LinkKit.xcframework` with the npm package for native iOS builds.

#### Requirements

| Name  | Version   |
| ----- | --------- |
| Xcode | >= 16.1.0 |
| iOS   | >= 15.0   |

## LinkKit V12.8.3 — 2026-06-11

#### Requirements

This SDK now works with any supported version of React Native.

### Changes

- **[Unable to resolve path to module 'react-native-plaid-link-sdk' #915)](https://github.com/plaid/react-native-plaid-link-sdk/issues/915)**

### Android

Android SDK [5.5.2](https://github.com/plaid/plaid-link-android/releases/tag/v5.5.2)

### Additions

- None

### Changes

- Remove kotlin.Metadata consumer proguard rule.
- Fix flutter reporting.

### Removals

- None

#### Requirements


| Name           | Version                            |
| -------------- | ---------------------------------- |
| Android Studio | 4.0+                               |
| Kotlin         | 1.9.25+ (Kotlin integrations only) |


### iOS

iOS SDK [6.4.3](https://github.com/plaid/plaid-link-ios/releases/tag/6.4.3)

### Changes

- No changes.

#### Requirements


| Name  | Version   |
| ----- | --------- |
| Xcode | >= 16.1.0 |
| iOS   | >= 14.0   |



## LinkKit V12.8.2 — 2026-06-01

#### Requirements

This SDK now works with any supported version of React Native.

### Changes

- **[Removed the redundant package="com.plaid" attribute from android/src/main/AndroidManifest.xml (#910)](https://github.com/plaid/react-native-plaid-link-sdk/commit/6f0807264701cee9d823561d436a5271eb04ad7c)**
- **[remove example package.lock files (#911)](https://github.com/plaid/react-native-plaid-link-sdk/commit/401ca6a6b5b730a127937b1e82b2c1f8da44ee14)**
- **[add ios key to codegen (#909)](https://github.com/plaid/react-native-plaid-link-sdk/commit/0dc4871f64d643d6d34699da0fab46d6a0c68abd)**
- **[Deprecate SIIP and create SIPP in LinkAccountSubtypeInvestment (#908)](https://github.com/plaid/react-native-plaid-link-sdk/commit/be062a5be619ec4856c2ece023b49584ea12ab5f)**
- **[fix LinkAccountSubtypeLoan using LinkAccountType.CREDIT (#907)](https://github.com/plaid/react-native-plaid-link-sdk/commit/42551c839ba0dd0e5b5fcf082bc0115da5a8ea1a)**

### Android

Android SDK [5.5.2](https://github.com/plaid/plaid-link-android/releases/tag/v5.5.2)

### Additions

- None

### Changes

- Remove kotlin.Metadata consumer proguard rule.
- Fix flutter reporting.

### Removals

- None

#### Requirements


| Name           | Version                            |
| -------------- | ---------------------------------- |
| Android Studio | 4.0+                               |
| Kotlin         | 1.9.25+ (Kotlin integrations only) |


### iOS

iOS SDK [6.4.3](https://github.com/plaid/plaid-link-ios/releases/tag/6.4.3)

### Changes

- No changes.

#### Requirements


| Name  | Version   |
| ----- | --------- |
| Xcode | >= 16.1.0 |
| iOS   | >= 14.0   |



## LinkKit V12.8.1 — 2026-05-27

#### Requirements

This SDK now works with any supported version of React Native.

### Changes

- Upgrade to Android SDK [5.5.2](https://github.com/plaid/plaid-link-android/releases/tag/v5.5.2)

### Android

Android SDK [5.5.2](https://github.com/plaid/plaid-link-android/releases/tag/v5.5.2)

### Additions

- None

### Changes

- Remove kotlin.Metadata consumer proguard rule.
- Fix flutter reporting.

### Removals

- None

#### Requirements

| Name | Version |
|------|---------|
| Android Studio | 4.0+ |
| Kotlin | 1.9.25+ (Kotlin integrations only) |

### iOS

iOS SDK [6.4.3](https://github.com/plaid/plaid-link-ios/releases/tag/6.4.3)

### Changes

- No changes.

#### Requirements

| Name | Version |
|------|---------|
| Xcode | >= 16.1.0 |
| iOS | >= 14.0 |


## LinkKit V12.8.0 — 2026-02-18

#### Requirements

This SDK now works with any supported version of React Native.

### Changes

- Adds missing LAYER_AUTOFILL_NOT_AVAILABLE event name on iOS
- Adds support to submit layer params on iOS & Android

### Android

Android SDK [5.5.1](https://github.com/plaid/plaid-link-android/releases/tag/v5.5.1)

### Additions

- None

### Changes

- Layer update.
- Add missing proguard consumer rule.

### Removals

- None

#### Requirements

| Name | Version |
|------|---------|
| Android Studio | 4.0+ |
| Kotlin | 1.9.25+ (Kotlin integrations only) |

### iOS

iOS SDK [6.4.3](https://github.com/plaid/plaid-link-ios/releases/tag/6.4.3)

### Changes

- Layer updates.

#### Requirements

| Name | Version |
|------|---------|
| Xcode | >= 16.1.0 |
| iOS | >= 14.0 |


## LinkKit V12.7.0 — 2025-11-04

#### Requirements

This SDK now works with any supported version of React Native.

### Changes

- Add `onLoad` to `LinkTokenConfiguration`, fired once when Link is fully loaded and ready to present. Use it to manage your own loading UI or defer presentation until ready.

### Android

Android SDK [5.5.0](https://github.com/plaid/plaid-link-android/releases/tag/v5.5.0)

### Additions

- None

### Changes

- Made LinkErrorCode.errorType public.
- Fixed bug where layer "auto" customization for light/dark mode was always dark, regardless of system setting.
- Added onLoad callback to Plaid.create for detecting when Link is ready to present.

### Removals

- None

#### Requirements

| Name | Version |
|------|---------|
| Android Studio | 4.0+ |
| Kotlin | 1.9.25+ (Kotlin integrations only) |

### iOS

iOS SDK [6.4.2](https://github.com/plaid/plaid-link-ios/releases/tag/6.4.2)

### Changes

- Resolved `syncFinanceKit` crash when running on iPad on compatibility mode.

#### Requirements

| Name | Version |
|------|---------|
| Xcode | >= 16.1.0 |
| iOS | >= 14.0 |



## LinkKit V12.6.1 — 2025-10-22

#### Requirements

This SDK now works with any supported version of React Native.

### Changes

- Resolved an issue where the `selection` value was missing in `LinkEvent.EventMetadata`.
- Improved internal debugging and logging to help diagnose customer-reported issues more effectively. 
- Upgrade to Android SDK [5.4.0](https://github.com/plaid/plaid-link-android/releases/tag/v5.4.0)
- Upgrade to iOS SDK [6.4.1](https://github.com/plaid/plaid-link-ios/releases/tag/6.4.1)

### Android

Android SDK [5.4.0](https://github.com/plaid/plaid-link-android/releases/tag/v5.4.0)

### Additions

- None

### Changes

- Resolved an issue where the `selection` value was missing in `LinkEvent.EventMetadata`.
- Improved internal debugging and logging to help diagnose customer-reported issues more effectively.

### Removals

- None

#### Requirements

| Name | Version |
|------|---------|
| Android Studio | 4.0+ |
| Kotlin | 1.9.25+ (Kotlin integrations only) |

### iOS

iOS SDK [6.4.2](https://github.com/plaid/plaid-link-ios/releases/tag/6.4.2)

### Changes

- Resolved `syncFinanceKit` crash when running on iPad on compatibility mode.

#### Requirements

| Name | Version |
|------|---------|
| Xcode | >= 16.1.0 |
| iOS | >= 14.0 |


## LinkKit V12.6.0 — 2025-10-06

#### Requirements

This SDK now works with any supported version of React Native.

### Changes

- Resolved an issue where the `selection` value was missing in `LinkEvent.EventMetadata`.
- Improved internal debugging and logging to help diagnose customer-reported issues more effectively. 
- Upgrade to Android SDK [5.4.0](https://github.com/plaid/plaid-link-android/releases/tag/v5.4.0)
- Upgrade to iOS SDK [6.4.1](https://github.com/plaid/plaid-link-ios/releases/tag/6.4.1)

### Android

Android SDK [5.4.0](https://github.com/plaid/plaid-link-android/releases/tag/v5.4.0)

### Additions

- None

### Changes

- Resolved an issue where the `selection` value was missing in `LinkEvent.EventMetadata`.
- Improved internal debugging and logging to help diagnose customer-reported issues more effectively.

### Removals

- None

#### Requirements

| Name | Version |
|------|---------|
| Android Studio | 4.0+ |
| Kotlin | 1.9.25+ (Kotlin integrations only) |

### iOS

iOS SDK [6.4.1](https://github.com/plaid/plaid-link-ios/releases/tag/6.4.1)

### Changes

- Resolved an issue where the `selection` value was missing in `LinkEvent.EventMetadata`.
- Improved internal debugging and logging to help diagnose customer-reported issues more effectively.

#### Requirements

| Name | Version |
|------|---------|
| Xcode | >= 16.1.0 |
| iOS | >= 14.0 |



## LinkKit V12.5.3 — 2025-09-16

#### Requirements

This SDK now works with any supported version of React Native.

### Changes

- Resolve issue [816](https://github.com/plaid/react-native-plaid-link-sdk/issues/816) with Android SDK upgrade to v5.3.4.

### Android

Android SDK [5.3.4](https://github.com/plaid/plaid-link-android/releases/tag/v5.3.4)

### Additions

- None

### Changes

- Fix retrofit reinitialization bug in edge cases.

### Removals

- None

#### Requirements

| Name | Version |
|------|---------|
| Android Studio | 4.0+ |
| Kotlin | 1.9.25+ (Kotlin integrations only) |

### iOS

iOS SDK [6.4.0](https://github.com/plaid/plaid-link-ios/releases/tag/6.4.0)

### Changes

- Add issueDescription and issueDetectedAt to EventMetadata.

#### Requirements

| Name | Version |
|------|---------|
| Xcode | >= 16.1.0 |
| iOS | >= 14.0 |



## LinkKit V12.5.2 — 2025-09-10

#### Requirements

This SDK now works with any supported version of React Native.

### Changes

- Resolve issue [810](https://github.com/plaid/react-native-plaid-link-sdk/issues/810) Support for react native 0.81+
- Adds `metadataJson` key to event data to allow for all keys to be camelCase.
- Updates Android SDK


### Android

Android SDK [5.3.3](https://github.com/plaid/plaid-link-android/releases/tag/v5.3.3)

### Additions

- None

### Changes

- Upgrade com.google.code.gson:gson to 2.9.1.
- Upgrade com.squareup.okhttp3:logging-interceptor to 4.9.2.

### Removals

- None

#### Requirements

| Name | Version |
|------|---------|
| Android Studio | 4.0+ |
| Kotlin | 1.9.25+ (Kotlin integrations only) |

### iOS

iOS SDK [6.4.0](https://github.com/plaid/plaid-link-ios/releases/tag/6.4.0)

### Changes

- Add issueDescription and issueDetectedAt to EventMetadata.

#### Requirements

| Name | Version |
|------|---------|
| Xcode | >= 16.1.0 |
| iOS | >= 14.0 |



## LinkKit V12.5.1 — 2025-09-04

#### Requirements

This SDK now works with any supported version of React Native.

### Changes

- Resolve issue [803](https://github.com/plaid/react-native-plaid-link-sdk/issues/803) Support for react native 0.81+


### Android

Android SDK [5.3.2](https://github.com/plaid/plaid-link-android/releases/tag/v5.3.2)

### Additions

- Upgrade com.google.protobuf:protobuf-kotlin-lite to 3.25.5
- Ensure SDK screens resize for keyboard insets on Android 15+

### Changes

- None

### Removals

- None

#### Requirements

| Name | Version |
|------|---------|
| Android Studio | 4.0+ |
| Kotlin | 1.9.25+ (Kotlin integrations only) |

### iOS

iOS SDK [6.4.0](https://github.com/plaid/plaid-link-ios/releases/tag/6.4.0)

### Changes

- Add issueDescription and issueDetectedAt to EventMetadata.

#### Requirements

| Name | Version |
|------|---------|
| Xcode | >= 16.1.0 |
| iOS | >= 14.0 |


## LinkKit V12.5.0 — 2025-09-04

#### Requirements

This SDK now works with any supported version of React Native.

### Changes

- Updates Android SDK to the latest version.
- Resolve issue [804](https://github.com/plaid/react-native-plaid-link-sdk/issues/804) bottom Navigation Bar Overlapping UI Elements


### Android

Android SDK [5.3.2](https://github.com/plaid/plaid-link-android/releases/tag/v5.3.2)

### Additions

- Upgrade com.google.protobuf:protobuf-kotlin-lite to 3.25.5
- Ensure SDK screens resize for keyboard insets on Android 15+

### Changes

- None

### Removals

- None

#### Requirements

| Name | Version |
|------|---------|
| Android Studio | 4.0+ |
| Kotlin | 1.9.25+ (Kotlin integrations only) |

### iOS

iOS SDK [6.4.0](https://github.com/plaid/plaid-link-ios/releases/tag/6.4.0)

### Changes

- Add issueDescription and issueDetectedAt to EventMetadata.

#### Requirements

| Name | Version |
|------|---------|
| Xcode | >= 16.1.0 |
| iOS | >= 14.0 |


## LinkKit V12.4.0 — 2025-08-06

#### Requirements

This SDK now works with any supported version of React Native.

### Changes

- Updates Android and iOS SDKs to the latest versions.
- metadata_json, issueId, issueDescription, issueDetectedAt to LinkEventMetadata.
- Add dateOfBirth to SubmissionData.
- Update submit APIs to allow for date of birth.
- Add LAYER_AUTOFILL_NOT_AVAILABLE to LinkEventName.

### Android

Android SDK [5.3.0](https://github.com/plaid/plaid-link-android/releases/tag/v5.3.0)

### Additions

- Add LAYER_AUTOFILL_NOT_AVAILABLE event.
- Add issueDescription and issueDetectedAt at event metadata fields.
- Update Layer submit API to support additional parameter dateOfBirth

### Changes

- None

### Removals

- None

#### Requirements

| Name | Version |
|------|---------|
| Android Studio | 4.0+ |
| Kotlin | 1.9.25+ (Kotlin integrations only) |

### iOS

iOS SDK [6.4.0](https://github.com/plaid/plaid-link-ios/releases/tag/6.4.0)

### Changes

- Add issueDescription and issueDetectedAt to EventMetadata.

#### Requirements

| Name | Version |
|------|---------|
| Xcode | >= 16.1.0 |
| iOS | >= 14.0 |


## LinkKit V12.3.2 — 2025-07-30

#### Requirements

This SDK now works with any supported version of React Native.

### Android

Android SDK [5.2.0](https://github.com/plaid/plaid-link-android/releases/tag/v5.2.0)

### Additions

- Add ISSUE_FOLLOWED, IDENTITY_MATCH_PASSED, and IDENTITY_MATCH_FAILED event names and issue_id event metadata field.

### Changes

- Improve destroy() API behavior in edge cases.

### Removals

- Reduce SDK size by 11.5% down from 5.0MB to 4.5MB. 
- Remove the androidx.recyclerview:recyclerview, androidx.constraintlayout:constraintlayout, and io.coil-kt:coil dependencies.

#### Requirements

| Name | Version |
|------|---------|
| Android Studio | 4.0+ |
| Kotlin | 1.9.25+ (Kotlin integrations only) |

### iOS

iOS SDK [6.3.2](https://github.com/plaid/plaid-link-ios/releases/tag/6.3.2)

### Changes

- Resolve XCFramework signing issue.

#### Requirements

| Name | Version |
|------|---------|
| Xcode | >= 16.1.0 |
| iOS | >= 14.0 |


## LinkKit V12.3.1 — 2025-07-28

#### Requirements

This SDK now works with any supported version of React Native.

### Android

Android SDK [5.2.0](https://github.com/plaid/plaid-link-android/releases/tag/v5.2.0)

### Additions

- Add ISSUE_FOLLOWED, IDENTITY_MATCH_PASSED, and IDENTITY_MATCH_FAILED event names and issue_id event metadata field.

### Changes

- Improve destroy() API behavior in edge cases.

### Removals

- Reduce SDK size by 11.5% down from 5.0MB to 4.5MB. 
- Remove the androidx.recyclerview:recyclerview, androidx.constraintlayout:constraintlayout, and io.coil-kt:coil dependencies.

#### Requirements

| Name | Version |
|------|---------|
| Android Studio | 4.0+ |
| Kotlin | 1.9.25+ (Kotlin integrations only) |

### iOS

iOS SDK [6.3.1](https://github.com/plaid/plaid-link-ios/releases/tag/6.3.1)

### Changes

- Expose Finance Kit sync simulated behavior to Objective-C (React Native).
- Updated Layer submit API
- Added Layer event LAYER_AUTOFILL_NOT_AVAILABLE

#### Requirements

| Name | Version |
|------|---------|
| Xcode | >= 16.1.0 |
| iOS | >= 14.0 |



## LinkKit V12.3.0 — 2025-07-24

#### Requirements

This SDK now works with any supported version of React Native.

### Android

Android SDK [5.2.0](https://github.com/plaid/plaid-link-android/releases/tag/v5.2.0)

### Additions

- Add ISSUE_FOLLOWED, IDENTITY_MATCH_PASSED, and IDENTITY_MATCH_FAILED event names and issue_id event metadata field.

### Changes

- Improve destroy() API behavior in edge cases.

### Removals

- Reduce SDK size by 11.5% down from 5.0MB to 4.5MB. 
- Remove the androidx.recyclerview:recyclerview, androidx.constraintlayout:constraintlayout, and io.coil-kt:coil dependencies.

#### Requirements

| Name | Version |
|------|---------|
| Android Studio | 4.0+ |
| Kotlin | 1.9.25+ (Kotlin integrations only) |

### iOS

iOS SDK [6.3.0](https://github.com/plaid/plaid-link-ios/releases/tag/6.3.0)

### SwiftUI API Enhancements

- Added `makePlaidLinkSheet()` to `Handler`: a convenience method that returns a `View` to present LinkKit using `.fullScreenCover` in SwiftUI applications.
- Added `plaidLink(isPresented:handler:)`: a SwiftUI view modifier to attach LinkKit to any `View`, such as a `Button`, using a pre-configured handler.
- Added `plaidLink(isPresented:token:onSuccess:onExit:onEvent:onLoad:errorView:)`: a flexible SwiftUI modifier for creating LinkKit sessions with just a link token and callbacks—no `Handler` required.

### Testing

- Improved FinanceKit testing capabilities in Sandbox.

### Event Tracking Improvements

- Added event names:
  - `IDENTITY_MATCH_PASSED`
  - `IDENTITY_MATCH_FAILED`
  - `ISSUE_FOLLOWED`
  - `SELECT_ACCOUNT`

#### Requirements

| Name | Version |
|------|---------|
| Xcode | >= 16.1.0 |
| iOS | >= 14.0 |



## LinkKit V12.2.1 — 2025-06-21

#### Requirements

This SDK now works with any supported version of React Native.

### Changes

- Resolve issue [782 PLKEnvironmentDevelopment not defined](https://github.com/plaid/react-native-plaid-link-sdk/issues/782).

### Android

Android SDK [5.1.1](https://github.com/plaid/plaid-link-android/releases/tag/v5.1.1)

### Additions

- Add AUTO_SUBMIT event name.
- Add INVALID_UPDATE_USERNAME item error.

### Changes

- Add Flutter SDK version tracking.
- Fixed edge to edge layout overlap issue in Android 15+.

### Removals

- Reduced SDK size by 20%, from 6.2 MB down to 5.0 MB.
- Removed org.bouncycastle:bcpkix-jdk15to18 dependency.

#### Requirements

| Name | Version |
|------|---------|
| Android Studio | 4.0+ |
| Kotlin | 1.9.25+ (Kotlin integrations only) |

### iOS

iOS SDK [6.2.1](https://github.com/plaid/plaid-link-ios/releases/tag/6.2.1)

#### Changes

- Add Flutter SDK version tracking.
- Reduced SDK size from 13.2MB to 8.9MB

#### Requirements

| Name | Version |
|------|---------|
| Xcode | >= 16.1.0 |
| iOS | >= 14.0 |


## LinkKit V12.2.0 — 2025-06-13

#### Requirements

This SDK now works with any supported version of React Native.

### Android

Android SDK [5.1.1](https://github.com/plaid/plaid-link-android/releases/tag/v5.1.1)

### Additions

- Add AUTO_SUBMIT event name.
- Add INVALID_UPDATE_USERNAME item error.

### Changes

- Add Flutter SDK version tracking.
- Fixed edge to edge layout overlap issue in Android 15+.

### Removals

- Reduced SDK size by 20%, from 6.2 MB down to 5.0 MB.
- Removed org.bouncycastle:bcpkix-jdk15to18 dependency.

#### Requirements

| Name | Version |
|------|---------|
| Android Studio | 4.0+ |
| Kotlin | 1.9.25+ (Kotlin integrations only) |

### iOS

iOS SDK [6.2.1](https://github.com/plaid/plaid-link-ios/releases/tag/6.2.1)

#### Changes

- Add Flutter SDK version tracking.
- Reduced SDK size from 13.2MB to 8.9MB

#### Requirements

| Name | Version |
|------|---------|
| Xcode | >= 16.1.0 |
| iOS | >= 14.0 |


## LinkKit V12.1.1 — 2025-04-03

### React Native

- Adds `destroy()` method for Android.
- Remove `async` from open method.

#### Requirements

This SDK now works with any supported version of React Native.

### Android

Android SDK [5.0.0](https://github.com/plaid/plaid-link-android/releases/tag/v5.0.0)

### Additions

- Add AUTO_SUBMIT event name.
- Add INVALID_UPDATE_USERNAME item error.

### Changes

- Upgrade Kotlin to 1.9.25.
- Upgrade to target and compile SDK version 35.
- Upgrade androidx.databinding:viewbinding library from 8.1.2 to 8.6.1.
- Upgrade androidx.activity:activity library from 1.6.0 to 1.8.2.
- Upgrade androidx.core:core-ktx library from 1.9.0 to 1.13.0.
- Upgrade androidx.fragment:fragment-ktx library from 1.9.0 to 1.13.0.
- Upgrade androidx.room:room-ktx library from 2.6.0 to 2.6.1.
- Upgrade androidx.lifecycle:lifecycle-runtime-ktx library from 2.5.1 to 2.6.1.
- Upgrade org.jetbrains.kotlinx:kotlinx-coroutines-core library from 1.7.1 to 1.7.3.

### Removals

- Remove PROFILE_ELIGIBILITY_CHECK_ERROR event name.

#### Requirements

| Name | Version |
|------|---------|
| Android Studio | 4.0+ |
| Kotlin | 1.8+ |

### iOS

iOS SDK [6.1.0](https://github.com/plaid/plaid-link-ios/releases/tag/6.1.0)

#### Changes

- Improved RememberMe experience.

#### Requirements

| Name | Version |
|------|---------|
| Xcode | >= 16.1.0 |
| iOS | >= 14.0 |



## LinkKit V12.1.0 — 2025-03-10

### React Native

- Updates iOS SDK to [6.1.0](https://github.com/plaid/plaid-link-ios/releases/tag/6.1.0)
- Resolves [issue 754](https://github.com/plaid/react-native-plaid-link-sdk/issues/754)

#### Requirements

This SDK now works with any supported version of React Native.

### Android

Android SDK [5.0.0](https://github.com/plaid/plaid-link-android/releases/tag/v5.0.0)

### Additions

- Add AUTO_SUBMIT event name.
- Add INVALID_UPDATE_USERNAME item error.

### Changes

- Upgrade Kotlin to 1.9.25.
- Upgrade to target and compile SDK version 35.
- Upgrade androidx.databinding:viewbinding library from 8.1.2 to 8.6.1.
- Upgrade androidx.activity:activity library from 1.6.0 to 1.8.2.
- Upgrade androidx.core:core-ktx library from 1.9.0 to 1.13.0.
- Upgrade androidx.fragment:fragment-ktx library from 1.9.0 to 1.13.0.
- Upgrade androidx.room:room-ktx library from 2.6.0 to 2.6.1.
- Upgrade androidx.lifecycle:lifecycle-runtime-ktx library from 2.5.1 to 2.6.1.
- Upgrade org.jetbrains.kotlinx:kotlinx-coroutines-core library from 1.7.1 to 1.7.3.

### Removals

- Remove PROFILE_ELIGIBILITY_CHECK_ERROR event name.

#### Requirements

| Name | Version |
|------|---------|
| Android Studio | 4.0+ |
| Kotlin | 1.8+ |

### iOS

iOS SDK [6.1.0](https://github.com/plaid/plaid-link-ios/releases/tag/6.1.0)

#### Changes

- Improved RememberMe experience.

#### Requirements

| Name | Version |
|------|---------|
| Xcode | >= 16.1.0 |
| iOS | >= 14.0 |


## LinkKit V12.0.3 — 2025-02-04

### React Native

- Updates iOS SDK to [6.0.4](https://github.com/plaid/plaid-link-ios/releases/tag/6.0.4)

#### Requirements

This SDK now works with any supported version of React Native.

### Android

Android SDK [5.0.0](https://github.com/plaid/plaid-link-android/releases/tag/v5.0.0)

### Additions

- Add AUTO_SUBMIT event name.
- Add INVALID_UPDATE_USERNAME item error.

### Changes

- Upgrade Kotlin to 1.9.25.
- Upgrade to target and compile SDK version 35.
- Upgrade androidx.databinding:viewbinding library from 8.1.2 to 8.6.1.
- Upgrade androidx.activity:activity library from 1.6.0 to 1.8.2.
- Upgrade androidx.core:core-ktx library from 1.9.0 to 1.13.0.
- Upgrade androidx.fragment:fragment-ktx library from 1.9.0 to 1.13.0.
- Upgrade androidx.room:room-ktx library from 2.6.0 to 2.6.1.
- Upgrade androidx.lifecycle:lifecycle-runtime-ktx library from 2.5.1 to 2.6.1.
- Upgrade org.jetbrains.kotlinx:kotlinx-coroutines-core library from 1.7.1 to 1.7.3.

### Removals

- Remove PROFILE_ELIGIBILITY_CHECK_ERROR event name.

#### Requirements

| Name | Version |
|------|---------|
| Android Studio | 4.0+ |
| Kotlin | 1.8+ |

### iOS

iOS SDK [6.0.4](https://github.com/plaid/plaid-link-ios/releases/tag/6.0.4)

#### Changes

- Fixed an issue where some sessions experienced delays in receiving the LAYER_READY event or did not receive it at all.
- Fixed an issue with XCFramework signature.

#### Requirements

| Name | Version |
|------|---------|
| Xcode | >= 16.1.0 |
| iOS | >= 14.0 |



## LinkKit V12.0.2 — 2025-01-30

### React Native

- Fixed: Resolved an [issue](https://github.com/plaid/react-native-plaid-link-sdk/issues/747) where the USE_FRAMEWORKS preprocessor check was failing for projects using use_frameworks! :linkage => :static.

#### Requirements

This SDK now works with any supported version of React Native.

### Android

Android SDK [5.0.0](https://github.com/plaid/plaid-link-android/releases/tag/v5.0.0)

### Additions

- Add AUTO_SUBMIT event name.
- Add INVALID_UPDATE_USERNAME item error.

### Changes

- Upgrade Kotlin to 1.9.25.
- Upgrade to target and compile SDK version 35.
- Upgrade androidx.databinding:viewbinding library from 8.1.2 to 8.6.1.
- Upgrade androidx.activity:activity library from 1.6.0 to 1.8.2.
- Upgrade androidx.core:core-ktx library from 1.9.0 to 1.13.0.
- Upgrade androidx.fragment:fragment-ktx library from 1.9.0 to 1.13.0.
- Upgrade androidx.room:room-ktx library from 2.6.0 to 2.6.1.
- Upgrade androidx.lifecycle:lifecycle-runtime-ktx library from 2.5.1 to 2.6.1.
- Upgrade org.jetbrains.kotlinx:kotlinx-coroutines-core library from 1.7.1 to 1.7.3.

### Removals

- Remove PROFILE_ELIGIBILITY_CHECK_ERROR event name.

#### Requirements

| Name | Version |
|------|---------|
| Android Studio | 4.0+ |
| Kotlin | 1.8+ |

### iOS

iOS SDK [6.0.2](https://github.com/plaid/plaid-link-ios/releases/tag/6.0.2)

#### Changes

- Add support for FinanceKit and Apple card.
- Improved returning user experience.

#### Requirements

| Name | Version |
|------|---------|
| Xcode | >= 16.1.0 |
| iOS | >= 14.0 |


## LinkKit V12.0.1 — 2025-01-24

### React Native

- Resolves issues with react native >= 0.76.0.
- Remove deprecated PlaidLink component.
- Remove deprecated openLink function.

#### Requirements

This SDK now works with any supported version of React Native.

### Android

Android SDK [5.0.0](https://github.com/plaid/plaid-link-android/releases/tag/v5.0.0)

### Additions

- Add AUTO_SUBMIT event name.
- Add INVALID_UPDATE_USERNAME item error.

### Changes

- Upgrade Kotlin to 1.9.25.
- Upgrade to target and compile SDK version 35.
- Upgrade androidx.databinding:viewbinding library from 8.1.2 to 8.6.1.
- Upgrade androidx.activity:activity library from 1.6.0 to 1.8.2.
- Upgrade androidx.core:core-ktx library from 1.9.0 to 1.13.0.
- Upgrade androidx.fragment:fragment-ktx library from 1.9.0 to 1.13.0.
- Upgrade androidx.room:room-ktx library from 2.6.0 to 2.6.1.
- Upgrade androidx.lifecycle:lifecycle-runtime-ktx library from 2.5.1 to 2.6.1.
- Upgrade org.jetbrains.kotlinx:kotlinx-coroutines-core library from 1.7.1 to 1.7.3.

### Removals

- Remove PROFILE_ELIGIBILITY_CHECK_ERROR event name.

#### Requirements

| Name | Version |
|------|---------|
| Android Studio | 4.0+ |
| Kotlin | 1.8+ |

### iOS

iOS SDK [6.0.2](https://github.com/plaid/plaid-link-ios/releases/tag/6.0.2)

#### Changes

- Add support for FinanceKit and Apple card.
- Improved returning user experience.

#### Requirements

| Name | Version |
|------|---------|
| Xcode | >= 16.1.0 |
| iOS | >= 14.0 |


## LinkKit V12.0.0 — 2025-01-03

### React Native

- Remove deprecated PlaidLink component.
- Remove deprecated openLink function.

#### Requirements

This SDK now works with any supported version of React Native.

### Android

Android SDK [5.0.0](https://github.com/plaid/plaid-link-android/releases/tag/v5.0.0)

### Additions

- Add AUTO_SUBMIT event name.
- Add INVALID_UPDATE_USERNAME item error.

### Changes

- Upgrade Kotlin to 1.9.25.
- Upgrade to target and compile SDK version 35.
- Upgrade androidx.databinding:viewbinding library from 8.1.2 to 8.6.1.
- Upgrade androidx.activity:activity library from 1.6.0 to 1.8.2.
- Upgrade androidx.core:core-ktx library from 1.9.0 to 1.13.0.
- Upgrade androidx.fragment:fragment-ktx library from 1.9.0 to 1.13.0.
- Upgrade androidx.room:room-ktx library from 2.6.0 to 2.6.1.
- Upgrade androidx.lifecycle:lifecycle-runtime-ktx library from 2.5.1 to 2.6.1.
- Upgrade org.jetbrains.kotlinx:kotlinx-coroutines-core library from 1.7.1 to 1.7.3.

### Removals

- Remove PROFILE_ELIGIBILITY_CHECK_ERROR event name.

#### Requirements

| Name | Version |
|------|---------|
| Android Studio | 4.0+ |
| Kotlin | 1.8+ |

### iOS

iOS SDK [6.0.0](https://github.com/plaid/plaid-link-ios/releases/tag/6.0.0)

#### Changes

- Add support for FinanceKit and Apple card.

#### Requirements

| Name | Version |
|------|---------|
| Xcode | >= 16.1.0 |
| iOS | >= 14.0 |



## LinkKit V12.0.0-beta.3 — 2024-08-06

### React Native

#### Requirements

This SDK now works with any supported version of React Native.

### Android

Android SDK [4.4.0](https://github.com/plaid/plaid-link-android/releases/tag/v4.4.0)

#### Changes
- Support Autofill for SMS OTP in Link Sessions using Google play-services-auth-api-phone library version 18.0.2.
- Change LinkActivity to `exported=false`.

#### Requirements

| Name | Version |
|------|---------|
| Android Studio | 4.0+ |
| Kotlin | 1.8+ |

### iOS

iOS SDK [6.0.0-beta5](https://github.com/plaid/plaid-link-ios/releases/tag/6.0.0-beta5)

#### Changes

- Resolves bug where large transaction syncs failed.
- Resolves bug where large account balance extraction failed.

#### Requirements

| Name | Version |
|------|---------|
| Xcode | >= 15.3.0 |
| iOS | >= 14.0 |


## LinkKit V12.0.0-beta.2 — 2024-05-24

### React Native

#### Requirements

This SDK now works with any supported version of React Native.

### Android

Android SDK [4.4.0](https://github.com/plaid/plaid-link-android/releases/tag/v4.4.0)

#### Changes
- Support Autofill for SMS OTP in Link Sessions using Google play-services-auth-api-phone library version 18.0.2.
- Change LinkActivity to `exported=false`.

#### Requirements

| Name | Version |
|------|---------|
| Android Studio | 4.0+ |
| Kotlin | 1.8+ |

### iOS

iOS SDK [6.0.0-beta2](https://github.com/plaid/plaid-link-ios/releases/tag/6.0.0-beta2)

#### Changes

- Add Objective-C FinanceKit APIs for React Native.
- Add support for FinanceKit and Apple card.

#### Requirements

| Name | Version |
|------|---------|
| Xcode | >= 15.3.0 |
| iOS | >= 14.0 |


## LinkKit V12.0.0-beta.1 — 2024-05-22

### React Native

#### Requirements

This SDK now works with any supported version of React Native.

### Android

Android SDK [4.4.0](https://github.com/plaid/plaid-link-android/releases/tag/v4.4.0)

#### Changes
- Support Autofill for SMS OTP in Link Sessions using Google play-services-auth-api-phone library version 18.0.2.
- Change LinkActivity to `exported=false`.

#### Requirements

| Name | Version |
|------|---------|
| Android Studio | 4.0+ |
| Kotlin | 1.8+ |

### iOS

iOS SDK [6.0.0-beta1](https://github.com/plaid/plaid-link-ios/releases/tag/6.0.0-beta1)

#### Changes

- Add support for FinanceKit and Apple card.

#### Requirements

| Name | Version |
|------|---------|
| Xcode | >= 15.3.0 |
| iOS | >= 14.0 |
