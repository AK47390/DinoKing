#!/usr/bin/env node
// Idempotent patch for electron-builder on headless Linux without wine:
// makes app-builder-lib use its pure-JS UninstallerReader (no wine) to
// generate the NSIS uninstaller when DK_UNINSTALLER_JS=1 is set.
//
//   DK_UNINSTALLER_JS=1 npx electron-builder --win nsis portable
//
// On Windows CI (or any box with wine) nothing changes: the env var is not
// set and electron-builder behaves exactly as upstream.
// Wired as a `postinstall` script so a fresh npm install is build-ready.
const fs = require("fs");
const path = require("path");

const file = path.join(
  __dirname,
  "..",
  "node_modules",
  "app-builder-lib",
  "out",
  "util",
  "macosVersion.js",
);

if (!fs.existsSync(file)) {
  console.log("patch-electron-builder: app-builder-lib not installed, skipping");
  process.exit(0);
}

let src = fs.readFileSync(file, "utf8");
if (src.includes("DK_UNINSTALLER_JS")) {
  console.log("patch-electron-builder: already applied");
  process.exit(0);
}

const anchor = 'function isMacOsCatalina() {';
const patch = `function isMacOsCatalina() {
    // Dino King local-build hook: on a Linux box without wine, force the
    // pure-JS UninstallerReader path (no wine needed to generate the NSIS
    // uninstaller). Windows CI is unaffected.
    if (process.env.DK_UNINSTALLER_JS === "1") {
        return true;
    }
`;
if (!src.includes(anchor)) {
  console.error("patch-electron-builder: anchor not found; upstream changed?");
  process.exit(1);
}
src = src.replace(anchor, patch);
fs.writeFileSync(file, src);
console.log("patch-electron-builder: applied (DK_UNINSTALLER_JS escape hatch)");
