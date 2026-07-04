import { execFileSync, execSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync, copyFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "opsboard");

function rel(file) {
  return path.relative(root, file);
}

function read(file) {
  return readFileSync(path.join(root, file), "utf8");
}

function fail(message) {
  throw new Error(message);
}

function copyRecursive(src, dest) {
  const st = statSync(src);
  if (st.isDirectory()) {
    mkdirSync(dest, { recursive: true });
    readdirSync(src).forEach((entry) => copyRecursive(path.join(src, entry), path.join(dest, entry)));
  } else {
    mkdirSync(path.dirname(dest), { recursive: true });
    copyFileSync(src, dest);
  }
}

function checkSyntax(file) {
  execFileSync(process.execPath, ["--check", path.join(root, file)], { stdio: "inherit" });
}

function ensureRequiredFiles() {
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
  required.forEach((file) => {
    if (!existsSync(path.join(root, file))) fail(`missing ${file}`);
  });
}

function validateStaticGuards() {
  const app = read("app.js");
  const index = read("index.html");
  const changelog = read("CHANGELOG.md");
  const version = (app.match(/APP_VERSION = "(\d+\.\d+\.\d+)"/) || [])[1];
  if (!version) fail("APP_VERSION marker not found");
  if (!changelog.includes(`## [${version}]`)) fail(`CHANGELOG.md has no entry for ${version}`);
  if (!/styles\.css\?v=\d+/.test(index)) fail("index.html missing versioned styles.css");
  if (!/app\.js\?v=\d+/.test(index)) fail("index.html missing versioned app.js");
  if (/src="\/src\/|\/node_modules\//.test(index)) fail("index.html references a build-only path");
  if (/console\.(log|debug)\(|debugger;|FIXME/.test(app)) fail("debug marker found in app.js");
  return version;
}

function writeBuildInfo(version) {
  let commit = "unknown";
  try {
    commit = execSync("git rev-parse --short HEAD", { cwd: root, encoding: "utf8" }).trim();
  } catch {
    // Git metadata can be absent in downloaded artifacts.
  }
  writeFileSync(path.join(outDir, "BUILD.txt"), [
    `Techniek OpsBoard Pro ${version}`,
    `Generated: ${new Date().toISOString()}`,
    `Source commit: ${commit}`,
    "",
  ].join("\n"));
}

function buildPublicArtifact(version) {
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
  ].forEach((file) => copyFileSync(path.join(root, file), path.join(outDir, file)));
  ["docs", "tests"].forEach((dir) => copyRecursive(path.join(root, dir), path.join(outDir, dir)));
  writeBuildInfo(version);
}

writeFileSync(path.join(root, ".nojekyll"), existsSync(path.join(root, ".nojekyll")) ? read(".nojekyll") : "");
checkSyntax("app.js");
checkSyntax("tests/qa.js");
ensureRequiredFiles();
const version = validateStaticGuards();
buildPublicArtifact(version);
console.log(`Release ${version} validated and ${rel(outDir)} refreshed.`);
