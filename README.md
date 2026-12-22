# Plaid React Native SDK

React Native SDK for Plaid Link, built on Expo Modules for the v13 native
architecture. The SDK supports Expo apps and bare React Native apps through the
same session-based JavaScript API.

## API documentation

- [React Native SDK documentation](https://plaid.com/docs/link/react-native/)
- [Plaid Link documentation](https://plaid.com/docs/link/)
- [Guidance for AI coding agents](./AGENTS.md)

## Requirements

### React Native and Expo

- React Native 0.76 or newer
- Expo 52 or newer, or bare React Native with Expo Modules installed
- A development build, custom native build, or bare native app

Expo Go is not supported because Plaid Link includes custom native code. Expo
apps should use a development build or another app build that includes this
native module.

### iOS

- iOS 15.1 or newer
- Xcode 16.1 or newer
- CocoaPods for installing native dependencies, or Expo's Swift Package Manager
  preview (see [Swift Package Manager (preview)](#swift-package-manager-preview))

### Android

- Android 7.1 (API level 25) or newer
- `compileSdkVersion` 36
- Kotlin 1.9.25 or newer for Kotlin integrations
- A package name registered in the Plaid Dashboard for Android OAuth flows

## Compatibility

The SDK supports React Native 0.76 or newer and Expo 52 or newer. Expo support
requires a development build, custom native build, or bare native app; Expo Go is
not supported.

| Lane              | React Native | Expo | CI coverage                                                                         |
| ----------------- | ------------ | ---- | ----------------------------------------------------------------------------------- |
| Minimum supported | 0.76         | 52   | Peer install and package export smoke test                                          |
| Current example   | 0.83         | 55   | Peer install and package export smoke test, Android unit tests, iOS simulator build |
| Latest Expo       | 0.85         | 56   | Packed SDK install and iOS prebuild smoke test                                      |

The root package unit tests run against the repository's development
dependencies, while the example app validates the current native integration on
both platforms.

## Migration guides

- [v13 migration guide](./V13_MIGRATION_GUIDE.md)

## Installation

### Expo projects

Install the package in an Expo project, then run the app in a development build
or another custom native runtime.

```sh
npm install react-native-plaid-link-sdk
```

If you are adding the SDK to an existing Expo app, rebuild the native app after
installation so the Plaid native module is included.

### Swift Package Manager (preview)

Expo SDK 58 can set up the iOS project with Swift Package Manager instead of
CocoaPods when `experiments.swiftPackageManager` is enabled in the app config.
The package ships a `Package.swift` for that pipeline. It links the same
`LinkKit.xcframework` the CocoaPods integration uses, so nothing else needs to
be installed.

```json
{
  "expo": {
    "experiments": {
      "swiftPackageManager": true
    }
  }
}
```

Swift Package Manager support is a preview in both React Native and Expo, and
CocoaPods remains the default and supported path. The setting needs Expo CLI
58.1.8 or newer (`npx expo --version`), and the manifest targets iOS 16.4, the
Expo SDK 58 floor. Run `npx expo prebuild` again after installing or upgrading
this package so the package graph is regenerated.

### Bare React Native projects

Bare React Native apps must install and configure the `expo` package before
using this SDK.

```sh
npm install react-native-plaid-link-sdk expo
npx pod-install
```

Follow Expo's guide for
[installing Expo Modules in an existing React Native app](https://docs.expo.dev/bare/installing-expo-modules/)
if your bare app does not already use Expo Modules.

## Plaid Dashboard setup

Configure the native app identifiers that your app will use with Link:

- Android package names
- iOS bundle identifiers
- OAuth redirect URIs for every environment your app supports

The link token passed to this SDK must be created by your server with the Link
configuration for the flow you want to launch. Do not create link tokens in the
mobile app.

## Standard Link

Create a Link session with a link token, then open it from your UI.

```ts
import { createPlaidLinkSession } from "react-native-plaid-link-sdk";

const session = await createPlaidLinkSession({
  token: "#GENERATED_LINK_TOKEN#",
  onSuccess: (success) => {
    console.log("Success", success);
  },
  onExit: (exit) => {
    console.log("Exit", exit);
  },
  onEvent: (event) => {
    console.log("Event", event);
  },
  onLoad: () => {
    console.log("Link loaded");
  },
});

await session.open();
```

Pass `true` to `session.open(true)` to request full-screen presentation on iOS.
The default presentation is used when this argument is omitted or `false`.

## Identity Verification

Identity Verification sessions use a dedicated creation function because IDV
flows do not emit the Link `onLoad` callback.

```ts
import { createPlaidIdentityVerificationSession } from "react-native-plaid-link-sdk";

const session = await createPlaidIdentityVerificationSession({
  token: "#GENERATED_IDENTITY_VERIFICATION_LINK_TOKEN#",
  onSuccess: (success) => {
    console.log("Success", success);
  },
  onExit: (exit) => {
    console.log("Exit", exit);
  },
  onEvent: (event) => {
    console.log("Event", event);
  },
});

await session.open();
```

The promise resolves as soon as the native IDV session is created. Do not wait
for `onLoad` before opening an Identity Verification session.

## Layer

Layer uses a dedicated session object. Submit user data once the Layer session is
ready, then open Link when the Layer flow emits the ready event.

```ts
import {
  LinkEventName,
  PlaidLayerSession,
  createPlaidLayerSession,
} from "react-native-plaid-link-sdk";

let session: PlaidLayerSession;

session = await createPlaidLayerSession({
  token: "#GENERATED_LINK_TOKEN#",
  onSuccess: (success) => {
    console.log("Success", success);
  },
  onExit: (exit) => {
    console.log("Exit", exit);
  },
  onEvent: async (event) => {
    if (event.eventName === LinkEventName.LAYER_READY) {
      await session.open();
    }
  },
});

await session.submit({
  phoneNumber: "415-555-0017",
  dateOfBirth: "1975-01-18",
});
```

## Headless Link

Headless Link creates a session that starts without presenting the standard Link
UI.

```ts
import { createPlaidHeadlessSession } from "react-native-plaid-link-sdk";

const session = await createPlaidHeadlessSession({
  token: "#GENERATED_LINK_TOKEN#",
  onSuccess: (success) => {
    console.log("Success", success);
  },
  onExit: (exit) => {
    console.log("Exit", exit);
  },
  onEvent: (event) => {
    console.log("Event", event);
  },
  onLoad: () => {
    console.log("Headless session loaded");
  },
});

await session.start();
```

## Embedded Search

Embedded Search is available on iOS and Android through
`PlaidEmbeddedSearchView`.

```tsx
import { PlaidEmbeddedSearchView } from "react-native-plaid-link-sdk";

export function EmbeddedSearch() {
  return (
    <PlaidEmbeddedSearchView
      token="#GENERATED_LINK_TOKEN#"
      style={{ height: 500 }}
      onLoad={() => {
        console.log("Embedded Search loaded");
      }}
      onSuccess={(success) => {
        console.log("Success", success);
      }}
      onExit={(exit) => {
        console.log("Exit", exit);
      }}
      onEvent={(event) => {
        console.log("Event", event);
      }}
    />
  );
}
```

## FinanceKit

FinanceKit is available on iOS only. Calling `syncFinanceKit` on Android rejects
with an error.

```ts
import {
  FinanceKitSyncBehavior,
  syncFinanceKit,
} from "react-native-plaid-link-sdk";

try {
  await syncFinanceKit({
    token: "#GENERATED_LINK_TOKEN#",
    requestAuthorizationIfNeeded: true,
    syncBehavior: FinanceKitSyncBehavior.LIVE,
  });

  console.log("FinanceKit sync complete");
} catch (error) {
  console.log("FinanceKit error", error);
}
```

A failed sync rejects with an error whose `code` names the cause, such as
`PERMISSION_NOT_REQUESTED`, `NO_ACCOUNTS`, `DATA_UNAVAILABLE`, `CHANNEL_CLOSED`
or `SYNC_TIMED_OUT`. `FinanceKitErrorType` lists every cause with the same
numbering as LinkKit's Objective-C `PLKPlaidFinanceKitError`.

### Checking FinanceKit access

`getFinanceKitStatus` reports whether your app can read the user's Apple Wallet
data without starting a sync or prompting the user. Use it to decide whether to
show a FinanceKit option, or to explain why a sync was skipped.

```ts
import {
  FinanceKitStatus,
  getFinanceKitStatus,
} from "react-native-plaid-link-sdk";

const status = await getFinanceKitStatus();

switch (status) {
  case FinanceKitStatus.AUTHORIZED:
    // Safe to sync without a permission prompt.
    break;
  case FinanceKitStatus.NOT_DETERMINED:
    // The user has not been asked yet; a sync with
    // requestAuthorizationIfNeeded: true will prompt them.
    break;
  case FinanceKitStatus.DENIED:
    // The user declined; send them to Settings to change it.
    break;
  case FinanceKitStatus.UNAVAILABLE:
  case FinanceKitStatus.UNKNOWN:
    // This device, region or OS cannot provide FinanceKit data.
    break;
}
```

`getFinanceKitStatus` requires iOS 17.4 or later and the same FinanceKit
entitlement as `syncFinanceKit`. It rejects with `UNSUPPORTED_IOS_VERSION` on
earlier iOS versions and throws on Android.

## Recovering a result after Android restarts your app

Android can kill your app while Link is open, most often while the user is
signing in at their bank in a browser. Link still finishes and returns its
result, but it returns to a new process whose JavaScript has not created a
session, so `onSuccess` and `onExit` never run.

Register a pending-result listener once when your app starts, outside the
screen that opens Link. It is called with any result that finished while nothing
was listening: immediately if one is already waiting, otherwise when it arrives.

```ts
import { addPendingLinkResultListener } from "react-native-plaid-link-sdk";

const subscription = addPendingLinkResultListener((result) => {
  if (result.type === "success") {
    // Send result.success.publicToken to your server.
  } else {
    // result.exit holds the same data onExit would have received.
  }
});

// Call subscription.remove() if the component that registered it unmounts.
```

`getPendingLinkResult()` resolves the same result, or `null`, for a one-off
check. The result can arrive after your app has started, so prefer the listener.

- Each result is delivered once and is held in memory only.
- Sessions that complete normally are unaffected and still call `onSuccess` or
  `onExit`.
- `onEvent` events from the interrupted session are not replayed.
- Android only. On iOS the listener is never called and `getPendingLinkResult`
  resolves `null`.

React Native can still drop a result that arrives before it has finished
starting ([facebook/react-native#52114](https://github.com/facebook/react-native/issues/52114)),
and this SDK never sees that result. If you need to cover that case, your server
can read the finished session, including its public token, from
[`/link/token/get`](https://plaid.com/docs/api/link/#linktokenget).

## Troubleshooting

### Expo Go cannot load the native module

Expo Go does not include Plaid Link's native code. Use an Expo development
build, another custom native runtime, or a bare React Native app.

### iOS build cannot find LinkKit

Run `npx pod-install` after installing or upgrading the package. v13 ships the
required `LinkKit.xcframework` in the npm package.

If the app uses Expo's Swift Package Manager preview, run `npx expo prebuild`
again after installing or upgrading the package so the package graph is
regenerated, and make sure the app is on Expo CLI 58.1.8 or newer.

### Android OAuth redirects fail

Confirm that the Android package name in your app matches the package name
configured in the Plaid Dashboard for the environment you are testing.

### iOS OAuth redirects fail

Confirm that the iOS bundle identifier and redirect URI are configured in the
Plaid Dashboard for the environment you are testing.

### TS2614: Module '"react-native-plaid-link-sdk"' has no exported member 'create'

v13 replaced the global `create` and `open` functions with session objects, so
pre-v13 usages no longer compile. Older v13 releases report one error per
removed import:

```
error TS2614: Module '"react-native-plaid-link-sdk"' has no exported member 'create'.
  Did you mean to use 'import create from "react-native-plaid-link-sdk"' instead?
error TS2614: Module '"react-native-plaid-link-sdk"' has no exported member 'open'.
  Did you mean to use 'import open from "react-native-plaid-link-sdk"' instead?
error TS2614: Module '"react-native-plaid-link-sdk"' has no exported member 'EmbeddedLinkView'.
  Did you mean to use 'import EmbeddedLinkView from "react-native-plaid-link-sdk"' instead?
```

Older v13 releases reported the same error for every other removed API.

**Do not follow the suggested default import.** The package does have a default
export, but it is the native module object, not these functions. Rewriting the
import as `import create from "react-native-plaid-link-sdk"` only moves the
failure to the next line:

```
error TS2349: This expression is not callable.
  Type 'ReactNativePlaidLinkSdkModule' has no call signatures.
```

Newer v13 releases retain every removed pre-v13 name — `create`, `open`,
`openLink`, `usePlaidEmitter`, `submit`, `destroy`, `dismissLink`, `PlaidLink`,
and `EmbeddedLinkView` — only as deprecated migration diagnostics. Their imports
resolve, but trying to use one produces `TS2349` with the exact replacement in
its type:

```
error TS2349: This expression is not callable.
  Type '{ readonly __migration_error__: "Removed in v13. Use await createPlaidLinkSession(config), then call await session.open() on the returned session."; }' has no call signatures.
```

Rendering `PlaidLink` or `EmbeddedLinkView` as a JSX element reports `TS2786`
with the same replacement:

```
error TS2786: 'EmbeddedLinkView' cannot be used as a JSX component.
  Its type '{ readonly __migration_error__: "Removed in v13. Use PlaidEmbeddedSearchView."; }' is not a valid JSX element type.
```

JavaScript callers receive the same replacement and a migration-guide link in a
runtime error. These diagnostic exports do not restore the pre-v13 global API.

Use the v13 replacements instead:

| Pre-v13                                 | v13                                                        |
| --------------------------------------- | ---------------------------------------------------------- |
| `create(config)`                        | `await createPlaidLinkSession(config)`                     |
| `open({ onSuccess, onExit })`           | `await session.open()` — callbacks move to the create call |
| `openLink({ tokenConfig, ... })`        | `createPlaidLinkSession(...)`, then `session.open()`       |
| `<PlaidLink>` component                 | Build your own button and call `createPlaidLinkSession`    |
| `usePlaidEmitter(listener)`             | Pass `onEvent` to the create call                          |
| `submit(data)`                          | `await session.submit(data)` on a Layer session            |
| `EmbeddedLinkView`                      | `PlaidEmbeddedSearchView`                                  |
| `syncFinanceKit(token, bool, bool, cb)` | `await syncFinanceKit({ token, ... })`                     |
| `destroy()`                             | Not needed — each create call resets session state         |
| `dismissLink()`                         | No replacement in v13                                      |

The [v13 migration guide](./V13_MIGRATION_GUIDE.md) has full before and after
examples for every flow.

### Cannot find module after upgrading to v13

Import from the package root only:

```ts
import { createPlaidLinkSession } from "react-native-plaid-link-sdk";
```

Do not import from `build/`, `src/`, `ios/`, or `android/` directly.

## Contributing

Issues and pull requests are welcome in this repository. Include the SDK
version, React Native version, Expo SDK version if applicable, platform, device
or simulator, and Link Session ID when reporting bugs.
