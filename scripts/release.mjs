import { copyFile, mkdir, readdir, rm, stat, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { extname, join } from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const root = process.cwd();
const publicDir = join(root, "opsboard");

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

async function checkSyntax(file) {
  await execFileAsync("node", ["--check", file], { cwd: root });
}

async function readText(file) {
  return await (await import("node:fs/promises")).readFile(join(root, file), "utf8");
}

async function assertGuardrails() {
  for (const file of requiredFiles) {
    if (!existsSync(join(root, file))) throw new Error(`missing required file: ${file}`);
  }
  const index = await readText("index.html");
  if (!/styles\.css\?v=\d+/.test(index)) throw new Error("index.html missing versioned styles.css");
  if (!/app\.js\?v=\d+/.test(index)) throw new Error("index.html missing versioned app.js");
  if (/src="\/src\/|\/node_modules\//.test(index)) throw new Error("index.html references a build-only path");

  const app = await readText("app.js");
  const match = app.match(/APP_VERSION = "(\d+\.\d+\.\d+)"/);
  if (!match) throw new Error("app.js missing APP_VERSION marker");
  const changelog = await readText("CHANGELOG.md");
  if (!changelog.includes(`## [${match[1]}]`)) throw new Error(`CHANGELOG.md has no entry for ${match[1]}`);
  if (/console\.(log|debug)\(|debugger;|FIXME/.test(app)) throw new Error("debug marker found in app.js");
}

async function copyTree(src, dest) {
  await mkdir(dest, { recursive: true });
  for (const entry of await readdir(src, { withFileTypes: true })) {
    const from = join(src, entry.name);
    const to = join(dest, entry.name);
    if (entry.isDirectory()) {
      await copyTree(from, to);
    } else if (entry.isFile()) {
      await copyFile(from, to);
    }
  }
}

async function copyIfExists(path) {
  const from = join(root, path);
  if (!existsSync(from)) return;
  const info = await stat(from);
  const to = join(publicDir, path);
  if (info.isDirectory()) {
    await copyTree(from, to);
  } else {
    await mkdir(join(to, ".."), { recursive: true });
    await copyFile(from, to);
  }
}

async function buildPublic() {
  await rm(publicDir, { recursive: true, force: true });
  await mkdir(publicDir, { recursive: true });
  for (const file of ["index.html", "styles.css", "app.js", "README.md", "CHANGELOG.md", "LICENSE"]) {
    await copyFile(join(root, file), join(publicDir, file));
  }
  for (const dir of ["tests", "docs"]) await copyIfExists(dir);
  await writeFile(join(publicDir, ".nojekyll"), "");
  await writeFile(join(publicDir, "BUILD.txt"), [
    "Techniek OpsBoard Pro public build",
    `Generated: ${new Date().toISOString()}`,
    `Version: ${(await readText("app.js")).match(/APP_VERSION = "([^"]+)"/)?.[1] || "unknown"}`,
    "",
  ].join("\n"));
}

await checkSyntax("app.js");
await checkSyntax("tests/qa.js");
await assertGuardrails();
await buildPublic();

const builtFiles = [];
async function collect(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      await collect(full);
    } else if (entry.isFile() && extname(entry.name) !== ".map") {
      builtFiles.push(full);
    }
  }
}
await collect(publicDir);
console.log(`Release validation passed. Refreshed opsboard/ with ${builtFiles.length} files.`);
