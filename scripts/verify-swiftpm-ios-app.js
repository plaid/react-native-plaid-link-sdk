// Builds a throwaway Expo app that consumes the packed SDK through Swift Package
// Manager and asserts that LinkKit is linked and embedded in the result.
//
// Expo's `experiments.swiftPackageManager` app config setting (Expo CLI 58.1.8+)
// makes `expo prebuild` set up iOS with React Native's SwiftPM pipeline instead of
// CocoaPods. That pipeline consumes this SDK through its Package.swift, so this is
// the only check that proves the manifest works end to end.
//
// Usage:
//   node scripts/verify-swiftpm-ios-app.js <sdk-tarball> [options]
//
// Options:
//   --app-dir <dir>             Where to create the app (default: a temp dir)
//   --expo <version>            expo version to install (default: 58)
//   --react-native <version>    react-native version to install (default: 0.88)
//   --react <version>           react version to install (default: 19.3.0)
//   --configurations <list>     Comma-separated Xcode configurations (default: Debug,Release)
//   --derived-data <dir>        Xcode DerivedData path (default: <app-dir>/DerivedData)
//   --install-only              Create the app and install dependencies, then stop
//   --skip-install              Reuse an existing app dir; do not npm install
//   --skip-prebuild             Reuse an existing ios/ project; do not prebuild
//
// Requires macOS, Xcode 16.1+ and network access for the first run: React Native
// downloads its prebuilt xcframeworks into ~/Library/Caches/ReactNative/spm-artifacts.

const { execFileSync, spawnSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const PACKAGE_NAME = "react-native-plaid-link-sdk";
const MODULE_CLASS = "ReactNativePlaidLinkSdkModule";
const APP_NAME = "plaidswiftpmapp";

function fail(message) {
  console.error(`SwiftPM iOS app verification failed: ${message}`);
  process.exit(1);
}

function log(message) {
  console.log(`[swiftpm-verify] ${message}`);
}

function parseArgs(argv) {
  const options = {
    tarball: null,
    appDir: null,
    expo: "58",
    reactNative: "0.88",
    react: "19.3.0",
    configurations: ["Debug", "Release"],
    derivedData: null,
    installOnly: false,
    skipInstall: false,
    skipPrebuild: false,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    const next = () => {
      index += 1;
      if (index >= argv.length) {
        fail(`${arg} requires a value`);
      }
      return argv[index];
    };

    switch (arg) {
      case "--app-dir":
        options.appDir = path.resolve(next());
        break;
      case "--expo":
        options.expo = next();
        break;
      case "--react-native":
        options.reactNative = next();
        break;
      case "--react":
        options.react = next();
        break;
      case "--configurations":
        options.configurations = next()
          .split(",")
          .map((value) => value.trim())
          .filter(Boolean);
        break;
      case "--derived-data":
        options.derivedData = path.resolve(next());
        break;
      case "--install-only":
        options.installOnly = true;
        break;
      case "--skip-install":
        options.skipInstall = true;
        break;
      case "--skip-prebuild":
        options.skipPrebuild = true;
        break;
      default:
        if (arg.startsWith("--")) {
          fail(`unknown option ${arg}`);
        }
        if (options.tarball) {
          fail(`unexpected argument ${arg}`);
        }
        options.tarball = path.resolve(arg);
    }
  }

  if (!options.tarball && !options.skipInstall) {
    fail("the first argument must be the packed SDK tarball");
  }

  if (options.configurations.length === 0) {
    fail("--configurations must name at least one Xcode configuration");
  }

  if ((options.skipInstall || options.skipPrebuild) && !options.appDir) {
    fail(
      "--skip-install and --skip-prebuild reuse an existing app; pass --app-dir"
    );
  }

  if (!options.appDir) {
    options.appDir = fs.mkdtempSync(
      path.join(os.tmpdir(), "plaid-swiftpm-app-")
    );
  }

  if (!options.derivedData) {
    options.derivedData = path.join(options.appDir, "DerivedData");
  }

  return options;
}

function run(command, args, { cwd, env, logFile } = {}) {
  log(`$ ${[command, ...args].join(" ")}`);
  const result = spawnSync(command, args, {
    cwd,
    env: { ...process.env, ...env },
    encoding: "utf8",
    maxBuffer: 1024 * 1024 * 256,
  });

  const output = `${result.stdout || ""}${result.stderr || ""}`;

  if (logFile) {
    fs.writeFileSync(logFile, output);
  }

  if (result.status !== 0) {
    const tail = output.split("\n").slice(-80).join("\n");
    fail(
      `${command} ${args.join(" ")} exited with ${result.status}${
        logFile ? ` (full log: ${logFile})` : ""
      }\n${tail}`
    );
  }

  return output;
}

function writeApp(appDir, options) {
  fs.mkdirSync(appDir, { recursive: true });

  const packageJson = {
    name: APP_NAME,
    version: "1.0.0",
    private: true,
    main: "index.js",
  };
  fs.writeFileSync(
    path.join(appDir, "package.json"),
    `${JSON.stringify(packageJson, null, 2)}\n`
  );

  const appJson = {
    expo: {
      name: APP_NAME,
      slug: APP_NAME,
      version: "1.0.0",
      newArchEnabled: true,
      jsEngine: "hermes",
      ios: {
        bundleIdentifier: `com.plaid.${APP_NAME}`,
      },
      experiments: {
        swiftPackageManager: true,
      },
    },
  };
  fs.writeFileSync(
    path.join(appDir, "app.json"),
    `${JSON.stringify(appJson, null, 2)}\n`
  );

  fs.writeFileSync(
    path.join(appDir, "index.js"),
    [
      'import { registerRootComponent } from "expo";',
      "",
      'import App from "./App";',
      "",
      "registerRootComponent(App);",
      "",
    ].join("\n")
  );

  fs.writeFileSync(
    path.join(appDir, "App.js"),
    [
      'import { Text } from "react-native";',
      `import { createPlaidLinkSession, sdkVersion } from "${PACKAGE_NAME}";`,
      "",
      "export default function App() {",
      "  return (",
      "    <Text>",
      "      Plaid {sdkVersion} {typeof createPlaidLinkSession}",
      "    </Text>",
      "  );",
      "}",
      "",
    ].join("\n")
  );

  log(`wrote app skeleton to ${appDir}`);
  log(
    `peers: expo@${options.expo} react-native@${options.reactNative} react@${options.react}`
  );
}

function installDependencies(appDir, options) {
  run(
    "npm",
    [
      "install",
      options.tarball,
      `expo@${options.expo}`,
      `react@${options.react}`,
      `react-native@${options.reactNative}`,
      "--package-lock=false",
      "--no-audit",
      "--no-fund",
    ],
    { cwd: appDir }
  );

  // Expo's "Generate Expo app.config" build phase resolves expo-constants from the
  // app root. npm nests the copy that `expo` depends on, so install it at the top
  // level at the version Expo bundles, as a real app would.
  run("npx", ["expo", "install", "expo-constants"], {
    cwd: appDir,
    env: { CI: "1", EXPO_NO_TELEMETRY: "1" },
  });

  run(
    "npm",
    ["ls", PACKAGE_NAME, "expo", "expo-constants", "react", "react-native"],
    { cwd: appDir }
  );
}

// Expo's SwiftPM plugin generates the `ExpoModulesCoreHeaders` stand-in package
// without a `platforms:` floor, so SwiftPM assumes iOS 12 while the React Native
// header products it depends on need iOS 15. Xcode 27 accepts the mismatch; Xcode 26
// fails with "requires minimum platform version 15.0 ... but this target supports
// 12.0". Expo fixed the generator in expo/expo#54961 by declaring expo-modules-core's
// floor. Until that ships in a release, apply the same one-line change to the
// installed plugin. The patch is skipped once the template already declares a floor.
function patchExpoStandInFloor(appDir) {
  const directJs = path.join(appDir, "node_modules/expo/scripts/spm/direct.js");

  if (!fs.existsSync(directJs)) {
    log(
      "note: expo/scripts/spm/direct.js not found; skipping the stand-in floor patch"
    );
    return;
  }

  const source = fs.readFileSync(directJs, "utf8");
  const template =
    'let package = Package(\n    name: "${name}",\n    products: [';

  if (!source.includes(template)) {
    log(
      "Expo's stand-in manifests already declare an iOS floor; no patch needed"
    );
    return;
  }

  const corePodspec = path.join(
    appDir,
    "node_modules/expo-modules-core/ExpoModulesCore.podspec"
  );
  const coreFloor =
    fs
      .readFileSync(corePodspec, "utf8")
      .match(/:ios\s*=>\s*['"]([^'"]+)['"]/)?.[1] ?? "15.1";
  const [coreMajor, coreMinor = 0] = coreFloor.split(".").map(Number);
  const floor =
    coreMajor < 15 || (coreMajor === 15 && coreMinor < 1) ? "15.1" : coreFloor;

  fs.writeFileSync(
    directJs,
    source.replace(
      template,
      `let package = Package(\n    name: "\${name}",\n    platforms: [.iOS("${floor}")],\n    products: [`
    )
  );
  log(
    `patched Expo's SwiftPM plugin to declare iOS ${floor} on its headers stand-ins (expo/expo#54961)`
  );
}

function prebuild(appDir) {
  run("npx", ["expo", "prebuild", "--platform", "ios", "--clean"], {
    cwd: appDir,
    env: {
      CI: "1",
      EXPO_NO_TELEMETRY: "1",
      // `pod deintegrate`, which the SwiftPM setup runs, crashes in CocoaPods on
      // newer Rubies when the shell has no UTF-8 locale.
      LANG: process.env.LANG || "en_US.UTF-8",
    },
    logFile: path.join(appDir, "prebuild.log"),
  });
}

function findXcodeProject(iosDir) {
  const projects = fs
    .readdirSync(iosDir)
    .filter((entry) => entry.endsWith(".xcodeproj"));

  if (projects.length !== 1) {
    fail(
      `expected exactly one .xcodeproj in ${iosDir}, found ${projects.length}`
    );
  }

  return path.join(iosDir, projects[0]);
}

function findFiles(directory, predicate, results = []) {
  if (!fs.existsSync(directory)) {
    return results;
  }

  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const entryPath = path.join(directory, entry.name);

    if (entry.isSymbolicLink()) {
      continue;
    }

    if (entry.isDirectory()) {
      findFiles(entryPath, predicate, results);
    } else if (predicate(entryPath)) {
      results.push(entryPath);
    }
  }

  return results;
}

function assertSwiftPMProject(appDir) {
  const iosDir = path.join(appDir, "ios");
  const xcodeproj = findXcodeProject(iosDir);
  const marker = path.join(xcodeproj, ".spm-injected.json");

  if (!fs.existsSync(marker)) {
    fail(
      `${path.relative(
        appDir,
        marker
      )} is missing: expo prebuild did not set up Swift Package Manager. ` +
        "Check that the installed Expo CLI supports experiments.swiftPackageManager (58.1.8+)."
    );
  }

  if (fs.existsSync(path.join(iosDir, "Pods"))) {
    fail(
      "ios/Pods exists: the app was integrated with CocoaPods, not SwiftPM."
    );
  }

  const providers = findFiles(path.join(iosDir, "build"), (file) =>
    file.endsWith("ExpoModulesProvider.swift")
  );

  if (providers.length === 0) {
    fail("no generated ExpoModulesProvider.swift found under ios/build");
  }

  const registered = providers.some((file) =>
    fs.readFileSync(file, "utf8").includes(MODULE_CLASS)
  );

  if (!registered) {
    fail(
      `${MODULE_CLASS} is not registered in ${providers
        .map((file) => path.relative(appDir, file))
        .join(", ")}: Expo autolinking did not pick up ${PACKAGE_NAME}`
    );
  }

  const directLink = path.join(
    iosDir,
    "build/generated/autolinking/expo/direct",
    PACKAGE_NAME
  );
  if (fs.existsSync(directLink)) {
    log(
      `Expo links ${PACKAGE_NAME} from its checked-in Package.swift as it stands`
    );
  } else {
    log(
      `note: ${path.relative(
        appDir,
        directLink
      )} not found; the Expo plugin layout may have changed`
    );
  }

  return { iosDir, xcodeproj, scheme: path.basename(xcodeproj, ".xcodeproj") };
}

function build(project, configuration, derivedData, appDir) {
  const logFile = path.join(appDir, `xcodebuild-${configuration}.log`);
  run(
    "xcodebuild",
    [
      "build",
      "-quiet",
      "-project",
      project.xcodeproj,
      "-scheme",
      project.scheme,
      "-configuration",
      configuration,
      "-destination",
      "generic/platform=iOS Simulator",
      "-derivedDataPath",
      derivedData,
      "CODE_SIGNING_ALLOWED=NO",
    ],
    { cwd: project.iosDir, logFile }
  );
}

function machOLinks(binary) {
  return execFileSync("otool", ["-L", binary], { encoding: "utf8" });
}

// Xcode 16+ Debug builds link the app's code into `<name>.debug.dylib` next to a
// stub executable, so the dylib is the binary that links LinkKit. Release builds
// link everything into the executable itself.
function codeBinary(appBundle, scheme) {
  const executable = path.join(appBundle, scheme);
  const debugDylib = path.join(appBundle, `${scheme}.debug.dylib`);
  const links = machOLinks(executable);

  if (
    links.includes(`@rpath/${scheme}.debug.dylib`) &&
    fs.existsSync(debugDylib)
  ) {
    return debugDylib;
  }

  return executable;
}

function assertLinkKitEmbedded(configuration, derivedData, scheme) {
  const productsDir = path.join(
    derivedData,
    "Build/Products",
    `${configuration}-iphonesimulator`
  );
  const apps = fs.existsSync(productsDir)
    ? fs.readdirSync(productsDir).filter((entry) => entry.endsWith(".app"))
    : [];

  if (apps.length !== 1) {
    fail(`expected exactly one .app in ${productsDir}, found ${apps.length}`);
  }

  const appBundle = path.join(productsDir, apps[0]);
  const embedded = path.join(appBundle, "Frameworks/LinkKit.framework/LinkKit");

  if (!fs.existsSync(embedded)) {
    fail(
      `${configuration}: LinkKit.framework is not embedded in ${appBundle}. ` +
        "The app would crash at launch with an image-not-found error."
    );
  }

  const binary = codeBinary(appBundle, scheme);
  const linked = machOLinks(binary);

  if (!linked.includes("LinkKit.framework/LinkKit")) {
    fail(
      `${configuration}: ${path.basename(
        binary
      )} does not link LinkKit.framework:\n${linked}`
    );
  }

  const symbols = execFileSync("nm", [binary], {
    encoding: "utf8",
    maxBuffer: 1024 * 1024 * 512,
  });

  if (symbols.trim() === "") {
    log(
      `${configuration}: ${path.basename(
        binary
      )} is stripped; skipping the ${MODULE_CLASS} symbol check`
    );
  } else if (!symbols.includes(MODULE_CLASS)) {
    fail(
      `${configuration}: ${MODULE_CLASS} symbols are missing from ${path.basename(
        binary
      )}: the SDK sources were not compiled into the app`
    );
  }

  log(
    `${configuration}: LinkKit is linked by ${path.basename(
      binary
    )} and embedded, ${MODULE_CLASS} is compiled in`
  );
}

function main() {
  if (process.platform !== "darwin") {
    fail("this check needs macOS and Xcode");
  }

  const options = parseArgs(process.argv.slice(2));

  if (!options.skipInstall) {
    if (!fs.existsSync(options.tarball)) {
      fail(`tarball not found: ${options.tarball}`);
    }
    writeApp(options.appDir, options);
    installDependencies(options.appDir, options);
  }

  if (options.installOnly) {
    log(
      `dependencies installed in ${options.appDir}; stopping before prebuild`
    );
    return;
  }

  if (!options.skipPrebuild) {
    patchExpoStandInFloor(options.appDir);
    prebuild(options.appDir);
  }

  const project = assertSwiftPMProject(options.appDir);

  for (const configuration of options.configurations) {
    build(project, configuration, options.derivedData, options.appDir);
    assertLinkKitEmbedded(configuration, options.derivedData, project.scheme);
  }

  log(`all configurations passed: ${options.configurations.join(", ")}`);
  log(`app: ${options.appDir}`);
}

main();
