import { execFile } from "node:child_process";
import { mkdir, readFile, rm, cp, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const root = new URL("../", import.meta.url);
const out = new URL("../opsboard/", import.meta.url);

async function checkSyntax(file) {
  await execFileAsync(process.execPath, ["--check", file], { cwd: root });
}

async function readText(path) {
  return readFile(new URL(path, root), "utf8");
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function copyIfExists(path) {
  const src = new URL(path, root);
  if (!existsSync(src)) return;
  await cp(src, new URL(path, out), { recursive: true });
}

async function main() {
  await checkSyntax("app.js");
  await checkSyntax("tests/qa.js");

  const [app, index, changelog, pkg] = await Promise.all([
    readText("app.js"),
    readText("index.html"),
    readText("CHANGELOG.md"),
    readText("package.json"),
  ]);
  const appVersion = app.match(/APP_VERSION = "([0-9]+\.[0-9]+\.[0-9]+)"/)?.[1];
  const packageVersion = JSON.parse(pkg).version;

  assert(appVersion, "APP_VERSION marker not found in app.js");
  assert(packageVersion === appVersion, "package.json version must match APP_VERSION");
  assert(index.includes("styles.css?v="), "index.html must reference versioned styles.css");
  assert(index.includes("app.js?v="), "index.html must reference versioned app.js");
  assert(!/src="\/src\/|\/node_modules\//.test(index), "index.html references a build-only asset path");
  assert(changelog.includes(`## [${appVersion}]`), `CHANGELOG.md has no entry for ${appVersion}`);
  assert(!/console\.(log|debug)\(|debugger;|FIXME/.test(app), "debug marker found in app.js");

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
  required.forEach((path) => assert(existsSync(new URL(path, root)), `missing ${path}`));

  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });
  for (const path of ["index.html", "styles.css", "app.js", "README.md", "CHANGELOG.md", "LICENSE", ".nojekyll", "tests", "docs"]) {
    await copyIfExists(path);
  }
  await writeFile(new URL("BUILD.txt", out), [
    "Techniek OpsBoard Pro public build",
    `Version: ${appVersion}`,
    `Built: ${new Date().toISOString()}`,
    "Source: pnpm run release",
    "",
  ].join("\n"));

  console.log(`Release checks passed; refreshed opsboard/ for v${appVersion}.`);
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
