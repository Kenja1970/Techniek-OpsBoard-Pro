import { execFileSync } from "node:child_process";
import { cp, mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const buildDir = path.join(root, "opsboard");

async function exists(file) {
  try {
    await stat(path.join(root, file));
    return true;
  } catch {
    return false;
  }
}

function run(label, command, args) {
  process.stdout.write(label + "\n");
  execFileSync(command, args, { cwd: root, stdio: "inherit" });
}

function fail(message) {
  throw new Error(message);
}

async function readText(file) {
  return readFile(path.join(root, file), "utf8");
}

async function copyIntoBuild(file) {
  await cp(path.join(root, file), path.join(buildDir, file), { recursive: true });
}

run("Checking app syntax", "node", ["--check", "app.js"]);
run("Checking QA syntax", "node", ["--check", "tests/qa.js"]);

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
for (const file of required) {
  if (!(await exists(file))) fail("missing required file: " + file);
}

const app = await readText("app.js");
const html = await readText("index.html");
const changelog = await readText("CHANGELOG.md");
const versionMatch = app.match(/APP_VERSION = "(\d+\.\d+\.\d+)"/);
if (!versionMatch) fail("APP_VERSION marker missing");
const version = versionMatch[1];
if (!changelog.includes("## [" + version + "]")) fail("CHANGELOG.md has no entry for " + version);
if (!/href="styles\.css\?v=\d+"/.test(html)) fail("index.html missing versioned styles.css");
if (!/src="app\.js\?v=\d+"/.test(html)) fail("index.html missing versioned app.js");
if (/src="\/src\/|\/node_modules\//.test(html)) fail("index.html references a build-only path");
if (/console\.(log|debug)\(|debugger;|FIXME/.test(app)) fail("debug marker found in app.js");

await rm(buildDir, { recursive: true, force: true });
await mkdir(path.join(buildDir, "tests"), { recursive: true });
await mkdir(path.join(buildDir, "docs", "qa"), { recursive: true });

for (const file of [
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
]) {
  await copyIntoBuild(file);
}

await writeFile(
  path.join(buildDir, "BUILD.txt"),
  [
    "Techniek OpsBoard Pro",
    "Version: " + version,
    "Generated: " + new Date().toISOString(),
    "Source: pnpm run release",
    "",
  ].join("\n"),
  "utf8",
);

process.stdout.write("Release validation passed; refreshed opsboard/ for version " + version + "\n");
