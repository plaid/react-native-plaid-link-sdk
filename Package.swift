// swift-tools-version: 6.0
import PackageDescription

// Swift Package Manager manifest for Expo's SwiftPM autolinking plugin (preview).
//
// CocoaPods builds do not read this file; they use ios/ReactNativePlaidLinkSdk.podspec.
//
// The plugin builds this manifest as it stands, through a symlink to this directory at
// `<app>/ios/build/generated/autolinking/expo/direct/react-native-plaid-link-sdk`, because
// the target depends on the `ExpoModulesCoreHeaders` product. Relative package paths such as
// `../ExpoModulesCoreHeaders` resolve against that symlink, not against this directory. The
// plugin emits that package itself, over expo-modules-core's prebuilt headers, together with
// the React Native header products this module compiles against.
//
// Depending on `ExpoModulesCoreHeaders` is what keeps LinkKit linked: without it the plugin
// mirrors the manifest into a generated package that keeps regular targets only, and the
// LinkKit binary target would be dropped.
//
// LinkKit is the same vendored `ios/Frameworks/LinkKit.xcframework` the podspec links, so
// this manifest needs no version bump when the bundled LinkKit changes.
//
// The iOS floor is Expo SDK 58's, not the podspec's 15.1: the `ExpoModulesCoreHeaders`
// package carries expo-modules-core's floor, and SwiftPM refuses a dependent that declares a
// lower one. CocoaPods builds keep the podspec's floor. Raise this when the Expo SDKs that
// support SwiftPM builds raise theirs.
let package = Package(
  name: "react-native-plaid-link-sdk",
  platforms: [
    .iOS("16.4")
  ],
  products: [
    .library(name: "ReactNativePlaidLinkSdk", targets: ["ReactNativePlaidLinkSdk"])
  ],
  dependencies: [
    .package(path: "../ExpoModulesCoreHeaders")
  ],
  targets: [
    .target(
      name: "ReactNativePlaidLinkSdk",
      dependencies: [
        "LinkKit",
        .product(name: "ExpoModulesCoreHeaders", package: "ExpoModulesCoreHeaders"),
      ],
      path: "ios/src"
    ),
    .binaryTarget(name: "LinkKit", path: "ios/Frameworks/LinkKit.xcframework"),
  ],
  swiftLanguageModes: [.v5]
)
