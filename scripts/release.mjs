import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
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

function fail(message) {
  console.error(`release: ${message}`);
  process.exit(1);
}

function read(rel) {
  return readFileSync(join(root, rel), "utf8");
}

for (const file of requiredFiles) {
  if (!existsSync(join(root, file))) fail(`missing required file ${file}`);
}

for (const file of ["app.js", "tests/qa.js", "scripts/release.mjs"]) {
  execFileSync(process.execPath, ["--check", join(root, file)], { stdio: "inherit" });
}

const indexHtml = read("index.html");
if (!/href="styles\.css\?v=\d+"/.test(indexHtml)) fail("index.html missing versioned relative styles.css");
if (!/src="app\.js\?v=\d+"/.test(indexHtml)) fail("index.html missing versioned relative app.js");
if (/src="\/src\/|\/node_modules\//.test(indexHtml)) fail("index.html references a build-only asset path");

const appJs = read("app.js");
const versionMatch = appJs.match(/APP_VERSION = "(\d+\.\d+\.\d+)"/);
if (!versionMatch) fail("APP_VERSION marker not found");
const version = versionMatch[1];
if (!read("CHANGELOG.md").includes(`## [${version}]`)) fail(`CHANGELOG.md has no entry for ${version}`);
if (/console\.(log|debug)\(|debugger;|FIXME/.test(appJs)) fail("debug marker found in app.js");

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

for (const file of ["index.html", "styles.css", "app.js", "README.md", "CHANGELOG.md", "LICENSE", ".nojekyll"]) {
  cpSync(join(root, file), join(outDir, file));
}
for (const dir of ["tests", "docs"]) {
  cpSync(join(root, dir), join(outDir, dir), { recursive: true });
}

let commit = "unknown";
try {
  commit = execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: root, encoding: "utf8" }).trim();
} catch {}

writeFileSync(
  join(outDir, "BUILD.txt"),
  [
    `Techniek OpsBoard Pro ${version}`,
    `Built: ${new Date().toISOString()}`,
    `Source commit: ${commit}`,
    "Release command: pnpm run release",
    "",
  ].join("\n"),
);

console.log(`release: validated ${version} and refreshed opsboard/`);
