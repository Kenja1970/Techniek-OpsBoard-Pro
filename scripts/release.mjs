import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, "..");
const publicDir = join(root, "opsboard");

function rel(path) {
  return join(root, path);
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function runNodeCheck(file) {
  execFileSync(process.execPath, ["--check", rel(file)], { stdio: "inherit" });
}

function read(path) {
  return readFileSync(rel(path), "utf8");
}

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

for (const file of requiredFiles) {
  assert(existsSync(rel(file)), `missing required file: ${file}`);
}

runNodeCheck("app.js");
runNodeCheck("tests/qa.js");

const index = read("index.html");
assert(/href="styles\.css\?v=\d+"/.test(index), "index.html must reference versioned relative styles.css");
assert(/src="app\.js\?v=\d+"/.test(index), "index.html must reference versioned relative app.js");
assert(!/src="\/src\/|\/node_modules\//.test(index), "index.html references a build-only asset path");

const app = read("app.js");
const versionMatch = app.match(/APP_VERSION = "(\d+\.\d+\.\d+)"/);
assert(versionMatch, "APP_VERSION marker missing");
const version = versionMatch[1];
assert(read("CHANGELOG.md").includes(`## [${version}]`), `CHANGELOG.md has no entry for ${version}`);
assert(!/console\.(log|debug)\(|debugger;|FIXME/.test(app), "debug marker found in app.js");

rmSync(publicDir, { recursive: true, force: true });
mkdirSync(publicDir, { recursive: true });

for (const file of ["index.html", "styles.css", "app.js", "README.md", "CHANGELOG.md", "LICENSE", ".nojekyll"]) {
  cpSync(rel(file), join(publicDir, file));
}

for (const dir of ["tests", "docs"]) {
  cpSync(rel(dir), join(publicDir, dir), { recursive: true });
}

let commit = "uncommitted";
try {
  commit = execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: root, encoding: "utf8" }).trim();
} catch (error) {
  // Build metadata is helpful but not required outside a Git checkout.
}

writeFileSync(
  join(publicDir, "BUILD.txt"),
  [
    "Techniek OpsBoard Pro public build",
    `Version: ${version}`,
    `Source commit: ${commit}`,
    `Generated: ${new Date().toISOString()}`,
    "",
  ].join("\n"),
);

console.log(`Release checks passed and refreshed opsboard/ for v${version}.`);
