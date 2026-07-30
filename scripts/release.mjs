import { execFileSync } from "node:child_process";
import { copyFile, cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "opsboard");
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

function run(cmd, args) {
  execFileSync(cmd, args, { cwd: root, stdio: "inherit" });
}

async function readText(file) {
  return readFile(path.join(root, file), "utf8");
}

async function assertReleaseGuardrails() {
  for (const file of requiredFiles) {
    if (!existsSync(path.join(root, file))) throw new Error(`Missing required file: ${file}`);
  }

  run(process.execPath, ["--check", "app.js"]);
  run(process.execPath, ["--check", "tests/qa.js"]);

  const [indexHtml, appJs, changelog] = await Promise.all([
    readText("index.html"),
    readText("app.js"),
    readText("CHANGELOG.md"),
  ]);

  if (!/styles\.css\?v=\d+/.test(indexHtml)) throw new Error("index.html must reference versioned styles.css");
  if (!/app\.js\?v=\d+/.test(indexHtml)) throw new Error("index.html must reference versioned app.js");
  if (/src="\/src\/|\/node_modules\//.test(indexHtml)) throw new Error("index.html references a build-only path");

  const version = appJs.match(/APP_VERSION = "(\d+\.\d+\.\d+)"/)?.[1];
  if (!version) throw new Error("APP_VERSION marker not found");
  if (!changelog.includes(`## [${version}]`)) throw new Error(`CHANGELOG.md has no entry for ${version}`);
  if (/console\.(log|debug)\(|debugger;|FIXME/.test(appJs)) throw new Error("Debug marker found in app.js");

  return version;
}

async function copyPublicBuild(version) {
  await rm(outDir, { recursive: true, force: true });
  await mkdir(outDir, { recursive: true });

  for (const file of ["index.html", "styles.css", "app.js", "README.md", "CHANGELOG.md", "LICENSE", ".nojekyll"]) {
    await copyFile(path.join(root, file), path.join(outDir, file));
  }
  await cp(path.join(root, "tests"), path.join(outDir, "tests"), { recursive: true });
  await cp(path.join(root, "docs"), path.join(outDir, "docs"), { recursive: true });
  await writeFile(
    path.join(outDir, "BUILD.txt"),
    `Techniek OpsBoard Pro ${version}\nBuilt: ${new Date().toISOString()}\nSource: pnpm run release\n`,
    "utf8",
  );
}

const version = await assertReleaseGuardrails();
await copyPublicBuild(version);
console.log(`Release ${version} validated and refreshed ./opsboard`);
