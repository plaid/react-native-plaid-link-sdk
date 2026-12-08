# Contributing

Thanks for helping improve the Plaid React Native SDK. This repository contains
the JavaScript API, Expo Module bindings, native iOS and Android integrations,
and the example app used to validate releases.

## Development setup

Use the Node version in `.nvmrc`, then install dependencies:

```sh
npm ci
```

The example app has its own dependencies:

```sh
cd example
npm install
```

## Local checks

Run the focused checks before opening a pull request:

```sh
npm run lint
npm test -- --coverage --no-watch --passWithNoTests
npm run build
npm run check:package
```

For packaging or release-facing changes, also run:

```sh
npm run pack:dry-run
npm run publish:dry-run
```

### Swift Package Manager

`Package.swift` lets Expo's Swift Package Manager preview build the SDK. It
links the vendored `ios/Frameworks/LinkKit.xcframework` directly, so updating
the bundled LinkKit needs no change to the manifest. Its iOS floor is the
`expo-modules-core` floor of the Expo SDKs that support SwiftPM builds (16.4 for
Expo 58), not the podspec's, because SwiftPM refuses a package that declares a
lower floor than the Expo headers package it depends on. The manifest test in
`src/__tests__/swift-package-manifest.test.ts` keeps it in step with the
podspec and, on macOS, evaluates it with `swift package dump-package`. Because
`npm test` runs on Linux in CI, the `validate-linkkit-xcframework` job also
evaluates the manifest with SwiftPM on every pull request.

To build a real Expo 58 app through Swift Package Manager against a packed
tarball (macOS and Xcode required, around 20 minutes on first run):

```sh
npm run build
node scripts/verify-swiftpm-ios-app.js "$(node scripts/pack-compat-tarball.js /tmp)"
```

The `expo-58-ios-swiftpm` job runs the same script on pull requests.

## Pull requests

- Keep public v13 APIs stable unless the change is explicitly approved as
  breaking.
- Update `README.md`, `CHANGELOG.md`, or `V13_MIGRATION_GUIDE.md` when behavior,
  setup, supported versions, or migration guidance changes.
- Include Android and iOS testing notes when native behavior changes.
- Do not commit generated example projects, coverage output, build artifacts, or
  local editor/system files.

## Bug reports

Useful bug reports include the SDK version, React Native version, Expo SDK
version when applicable, whether the app is running in Expo Go or a development
build, platform, device or simulator, Link Session ID, logs, and a minimal
reproduction.
