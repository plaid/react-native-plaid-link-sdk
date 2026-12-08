import { spawnSync } from "child_process";
import fs from "fs";
import os from "os";
import path from "path";

import packageJson from "../../package.json";

const root = path.join(__dirname, "../..");
const manifestPath = path.join(root, "Package.swift");
const podspecPath = path.join(root, "ios/ReactNativePlaidLinkSdk.podspec");
const xcframeworkPath = "ios/Frameworks/LinkKit.xcframework";
const sourcesPath = "ios/src";

const manifest = fs.readFileSync(manifestPath, "utf8");
const podspec = fs.readFileSync(podspecPath, "utf8");

function podspecValue(attribute: string): string {
  const match = podspec.match(
    new RegExp(`s\\.${attribute}\\s*=\\s*['"]([^'"]+)['"]`)
  );

  if (!match) {
    throw new Error(`Could not read s.${attribute} from the podspec`);
  }

  return match[1];
}

function manifestIosFloor(): string {
  const match = manifest.match(/\.iOS\("([^"]+)"\)/);

  if (!match) {
    throw new Error("Could not read the iOS platform floor from Package.swift");
  }

  return match[1];
}

function compareVersions(a: string, b: string): number {
  const left = a.split(".").map(Number);
  const right = b.split(".").map(Number);

  for (let i = 0; i < Math.max(left.length, right.length); i += 1) {
    const difference = (left[i] ?? 0) - (right[i] ?? 0);
    if (difference !== 0) {
      return difference;
    }
  }

  return 0;
}

function podspecIosFloor(): string {
  const match = podspec.match(/:ios\s*=>\s*['"]([^'"]+)['"]/);

  if (!match) {
    throw new Error("Could not read the iOS platform floor from the podspec");
  }

  return match[1];
}

describe("Package.swift", () => {
  it("is shipped in the npm package", () => {
    expect(packageJson.files).toContain("Package.swift");
  });

  it("names the same product as the podspec module", () => {
    const moduleName = podspecValue("module_name");

    expect(manifest).toMatch(
      new RegExp(
        `\\.library\\(name: "${moduleName}", targets: \\["${moduleName}"\\]\\)`
      )
    );
    expect(manifest).toMatch(
      new RegExp(`\\.target\\(\\s*name: "${moduleName}",`)
    );
  });

  // The manifest declares Expo SDK 58's floor rather than the podspec's: the
  // ExpoModulesCoreHeaders package carries expo-modules-core's floor and SwiftPM
  // refuses a dependent that declares a lower one. It must never drop below the
  // podspec, which is what CocoaPods builds support.
  it("declares an iOS floor no lower than the podspec's", () => {
    expect(manifestIosFloor()).toMatch(/^\d+\.\d+$/);
    expect(
      compareVersions(manifestIosFloor(), podspecIosFloor())
    ).toBeGreaterThanOrEqual(0);
  });

  it("compiles in the Swift language mode the podspec declares", () => {
    const [swiftMajor] = podspecValue("swift_version").split(".");

    expect(manifest).toContain(`swiftLanguageModes: [.v${swiftMajor}]`);
  });

  it("links the vendored LinkKit xcframework as a binary target", () => {
    expect(manifest).toContain(
      `.binaryTarget(name: "LinkKit", path: "${xcframeworkPath}")`
    );
    expect(manifest).toMatch(/dependencies: \[\s*"LinkKit",/);
    expect(podspecValue("vendored_frameworks")).toBe(
      path.relative("ios", xcframeworkPath)
    );
    expect(fs.existsSync(path.join(root, xcframeworkPath, "Info.plist"))).toBe(
      true
    );
  });

  it("compiles the same sources the podspec compiles", () => {
    expect(manifest).toContain(`path: "${sourcesPath}"`);
    expect(manifest).not.toMatch(/\bexclude:/);
    expect(manifest).not.toMatch(/\bsources:/);

    const sourceDir = path.join(root, sourcesPath);
    const entries = fs
      .readdirSync(sourceDir, { withFileTypes: true })
      .filter((entry) => !entry.name.startsWith("."));

    expect(entries.length).toBeGreaterThan(0);
    for (const entry of entries) {
      expect(entry.isFile()).toBe(true);
      expect(path.extname(entry.name)).toBe(".swift");
    }
  });

  // Depending on ExpoModulesCoreHeaders is what makes Expo's SwiftPM plugin build this
  // manifest as it stands. Without it the plugin mirrors only regular targets into a
  // generated package and the LinkKit binary target is dropped.
  it("depends on the ExpoModulesCoreHeaders stand-in so Expo builds it as it stands", () => {
    expect(manifest).toContain('.package(path: "../ExpoModulesCoreHeaders")');
    expect(manifest).toContain(
      '.product(name: "ExpoModulesCoreHeaders", package: "ExpoModulesCoreHeaders")'
    );
  });

  it("does not declare dependencies the Expo plugin injects itself", () => {
    expect(manifest).not.toMatch(/ExpoModulesCore"/);
    expect(manifest).not.toMatch(/\.package\(url:/);
  });
});

const swiftAvailable =
  process.platform === "darwin" &&
  spawnSync("xcrun", ["--find", "swift"], { encoding: "utf8" }).status === 0;

(swiftAvailable ? describe : describe.skip)(
  "Package.swift evaluated by SwiftPM",
  () => {
    let dump: {
      name: string;
      platforms: { platformName: string; version: string }[];
      products: { name: string; targets: string[] }[];
      targets: {
        name: string;
        type: string;
        path?: string;
        dependencies: Record<string, unknown>[];
      }[];
      dependencies: Record<string, unknown>[];
    };

    beforeAll(() => {
      const scratch = fs.mkdtempSync(
        path.join(os.tmpdir(), "plaid-package-swift-")
      );

      // dump-package evaluates the manifest without resolving dependencies, so the
      // plugin-provided ../ExpoModulesCoreHeaders package does not need to exist.
      const result = spawnSync(
        "xcrun",
        ["swift", "package", "--scratch-path", scratch, "dump-package"],
        { cwd: root, encoding: "utf8", maxBuffer: 1024 * 1024 * 16 }
      );

      fs.rmSync(scratch, { recursive: true, force: true });

      if (result.status !== 0) {
        throw new Error(
          `swift package dump-package failed:\n${
            result.stderr || result.stdout
          }`
        );
      }

      dump = JSON.parse(result.stdout);
    }, 180_000);

    it("parses with the package and product names Expo expects", () => {
      expect(dump.name).toBe(packageJson.name);
      expect(dump.products.map((product) => product.name)).toEqual([
        podspecValue("module_name"),
      ]);
    });

    it("declares one regular target over ios/src and one binary target", () => {
      const byType = Object.fromEntries(
        dump.targets.map((target) => [target.type, target])
      );

      expect(Object.keys(byType).sort()).toEqual(["binary", "regular"]);
      expect(byType.regular.path).toBe(sourcesPath);
      expect(byType.binary.name).toBe("LinkKit");
      expect(byType.binary.path).toBe(xcframeworkPath);
    });

    it("wires the regular target to LinkKit and the headers stand-in", () => {
      const regular = dump.targets.find((target) => target.type === "regular");
      const serialized = JSON.stringify(regular?.dependencies);

      expect(serialized).toContain('"LinkKit"');
      expect(serialized).toContain('"ExpoModulesCoreHeaders"');
    });

    it("only depends on the local headers stand-in package", () => {
      expect(dump.dependencies).toHaveLength(1);
      expect(Object.keys(dump.dependencies[0])).toEqual(["fileSystem"]);
    });

    it("targets the iOS floor the manifest declares", () => {
      expect(dump.platforms).toEqual([
        expect.objectContaining({
          platformName: "ios",
          version: manifestIosFloor(),
        }),
      ]);
    });
  }
);
