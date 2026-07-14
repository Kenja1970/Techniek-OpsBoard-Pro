import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "opsboard");

function pathOf(file) {
  return join(root, file);
}

function read(file) {
  return readFileSync(pathOf(file), "utf8");
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function copyFile(file) {
  const from = pathOf(file);
  const to = join(outDir, file);
  mkdirSync(dirname(to), { recursive: true });
  cpSync(from, to);
}

function copyDir(dir) {
  cpSync(pathOf(dir), join(outDir, dir), {
    recursive: true,
    filter: (src) => !src.includes(`${dir}/.DS_Store`),
  });
}

function syntaxCheck(file) {
  execFileSync(process.execPath, ["--check", pathOf(file)], { stdio: "inherit" });
}

function validate() {
  syntaxCheck("app.js");
  syntaxCheck("tests/qa.js");

  const required = [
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
  required.forEach((file) => assert(existsSync(pathOf(file)), `missing required file: ${file}`));

  const html = read("index.html");
  assert(/href="styles\.css\?v=\d+"/.test(html), "index.html must reference versioned relative styles.css");
  assert(/src="app\.js\?v=\d+"/.test(html), "index.html must reference versioned relative app.js");
  assert(!/src="\/src\/|\/node_modules\//.test(html), "index.html references a build-only asset path");

  const app = read("app.js");
  const versionMatch = app.match(/APP_VERSION = "(\d+\.\d+\.\d+)"/);
  assert(versionMatch, "APP_VERSION marker not found in app.js");
  const version = versionMatch[1];
  assert(read("CHANGELOG.md").includes(`## [${version}]`), `CHANGELOG.md has no entry for ${version}`);
  assert(!/console\.(log|debug)\(|debugger;|FIXME/.test(app), "debug marker found in app.js");

  return version;
}

function build(version) {
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });

  [
    "index.html",
    "styles.css",
    "app.js",
    "README.md",
    "CHANGELOG.md",
    "LICENSE",
    ".nojekyll",
  ].forEach(copyFile);
  copyDir("tests");
  copyDir("docs");

  writeFileSync(
    join(outDir, "BUILD.txt"),
    [
      "Techniek OpsBoard Pro public build",
      `Version: ${version}`,
      `Built: ${new Date().toISOString()}`,
      "Source: pnpm run release",
      "",
    ].join("\n"),
  );
}

try {
  const version = validate();
  build(version);
  console.log(`Release validation passed; refreshed opsboard/ for v${version}.`);
} catch (error) {
  console.error(`Release failed: ${error.message}`);
  process.exit(1);
}
