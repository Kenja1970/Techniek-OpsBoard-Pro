import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const outDir = path.join(root, "opsboard");

function fail(message) {
  console.error("release:", message);
  process.exit(1);
}

function read(rel) {
  return readFileSync(path.join(root, rel), "utf8");
}

function requireFile(rel) {
  if (!existsSync(path.join(root, rel))) fail(`missing ${rel}`);
}

function checkSyntax(rel) {
  const result = spawnSync(process.execPath, ["--check", rel], { cwd: root, encoding: "utf8" });
  if (result.status !== 0) {
    process.stdout.write(result.stdout || "");
    process.stderr.write(result.stderr || "");
    fail(`${rel} failed JavaScript syntax check`);
  }
}

[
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
].forEach(requireFile);

checkSyntax("app.js");
checkSyntax("tests/qa.js");

const indexHtml = read("index.html");
if (!/styles\.css\?v=\d+/.test(indexHtml)) fail("index.html missing versioned styles.css reference");
if (!/app\.js\?v=\d+/.test(indexHtml)) fail("index.html missing versioned app.js reference");
if (/src="\/src\/|\/node_modules\//.test(indexHtml)) fail("index.html references build-only asset paths");

const appJs = read("app.js");
const versionMatch = appJs.match(/APP_VERSION = "(\d+\.\d+\.\d+)"/);
if (!versionMatch) fail("APP_VERSION marker not found");
const appVersion = versionMatch[1];
if (!read("CHANGELOG.md").includes(`## [${appVersion}]`)) fail(`CHANGELOG.md has no entry for ${appVersion}`);
if (/console\.(log|debug)\(|debugger;|FIXME/.test(appJs)) fail("debug marker found in app.js");

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

["index.html", "styles.css", "app.js", "README.md", "LICENSE", "CHANGELOG.md", ".nojekyll"].forEach((rel) => {
  cpSync(path.join(root, rel), path.join(outDir, rel), { recursive: true });
});
["tests", "docs"].forEach((rel) => {
  cpSync(path.join(root, rel), path.join(outDir, rel), { recursive: true });
});

const git = spawnSync("git", ["rev-parse", "--short", "HEAD"], { cwd: root, encoding: "utf8" });
const commit = git.status === 0 ? git.stdout.trim() : "unknown";
writeFileSync(
  path.join(outDir, "BUILD.txt"),
  `Techniek OpsBoard Pro ${appVersion}\nBuilt: ${new Date().toISOString()}\nCommit: ${commit}\n`,
);

console.log(`release: validated v${appVersion} and refreshed opsboard/`);
