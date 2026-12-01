const fs = require('fs');
const path = require('path');

// Publishing builds `dist` with whatever is in node_modules. A tree left over
// from another branch compiles with a different TypeScript and changes the
// published type declarations, so refuse to publish unless every installed
// package is the version package-lock.json pins.

const root = path.resolve(__dirname, '..');
const lockfile = require(path.join(root, 'package-lock.json'));

const differences = [];

for (const [location, locked] of Object.entries(lockfile.packages)) {
  if (!location.startsWith('node_modules/')) {
    continue;
  }

  const manifestPath = path.join(root, location, 'package.json');

  if (!fs.existsSync(manifestPath)) {
    // npm skips optional packages for other platforms, and peer packages
    // under --legacy-peer-deps.
    if (!locked.optional && !locked.peer) {
      differences.push(`${location}: not installed, locked ${locked.version}`);
    }
    continue;
  }

  const installed = JSON.parse(fs.readFileSync(manifestPath, 'utf8')).version;

  if (installed !== locked.version) {
    differences.push(
      `${location}: installed ${installed}, locked ${locked.version}`,
    );
  }
}

if (differences.length > 0) {
  const shown = differences.slice(0, 10);

  console.error(
    `node_modules does not match package-lock.json (${differences.length} packages):`,
  );
  shown.forEach(difference => console.error(`  ${difference}`));
  if (differences.length > shown.length) {
    console.error(`  ...and ${differences.length - shown.length} more`);
  }
  console.error('Run `npm ci --legacy-peer-deps`, then publish again.');
  process.exit(1);
}

console.log('Installed dependencies match package-lock.json.');
