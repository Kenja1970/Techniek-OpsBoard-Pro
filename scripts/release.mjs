import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const root = process.cwd();
const outDir = join(root, "opsboard");
const requiredFiles = [
  "index.html",
  "styles.css",
  "app.js",
  "README.md",
  "CHANGELOG.md",
  "LICENSE",
  ".nojekyll",
  "tests/qa.html",
  "tests/qa.js",
  "docs/qa/QA-REPORT.md",
];
const publicEntries = [
  "index.html",
  "styles.css",
  "app.js",
  "README.md",
  "CHANGELOG.md",
  "LICENSE",
  ".nojekyll",
  "tests",
  "docs",
];

function read(path) {
  return readFileSync(join(root, path), "utf8");
}

function fail(message) {
  throw new Error(message);
}

function assertRequiredFiles() {
  requiredFiles.forEach((file) => {
    if (!existsSync(join(root, file))) fail(`missing ${file}`);
  });
}

function assertVersionedAssets() {
  const html = read("index.html");
  if (!html.includes("styles.css?v=")) fail("index.html missing versioned styles.css");
  if (!html.includes("app.js?v=")) fail("index.html missing versioned app.js");
  if (/src="\/src\/|\/node_modules\//.test(html)) fail("index.html references a build-only path");
}

function assertVersionMarkers() {
  const app = read("app.js");
  const match = app.match(/APP_VERSION = "([0-9]+\.[0-9]+\.[0-9]+)"/);
  if (!match) fail("APP_VERSION marker not found");
  const pkg = JSON.parse(read("package.json"));
  if (pkg.version !== match[1]) fail(`package version ${pkg.version} does not match APP_VERSION ${match[1]}`);
  if (!read("CHANGELOG.md").includes(`## [${match[1]}]`)) fail(`CHANGELOG.md has no entry for ${match[1]}`);
}

function assertNoDebugMarkers() {
  const app = read("app.js");
  if (/console\.(log|debug)\(|debugger;|FIXME/.test(app)) fail("debug marker found in app.js");
}

function syntaxCheck(file) {
  execFileSync(process.execPath, ["--check", file], { cwd: root, stdio: "inherit" });
}

function copyPublicBuild() {
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  publicEntries.forEach((entry) => {
    const src = join(root, entry);
    const dest = join(outDir, entry);
    mkdirSync(dirname(dest), { recursive: true });
    if (statSync(src).isDirectory()) cpSync(src, dest, { recursive: true });
    else cpSync(src, dest);
  });
  writeFileSync(join(outDir, "BUILD.txt"), [
    "Techniek OpsBoard Pro public build",
    `Generated: ${new Date().toISOString()}`,
    "Command: pnpm run release",
    "",
  ].join("\n"));
}

syntaxCheck("app.js");
syntaxCheck("tests/qa.js");
assertRequiredFiles();
assertVersionedAssets();
assertVersionMarkers();
assertNoDebugMarkers();
copyPublicBuild();

console.log("Release validation passed and /opsboard public build refreshed.");
