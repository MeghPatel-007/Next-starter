// Package verification suite: run with `npm test` (no model/API, local only).
// Checks: package JSON validity, CLI startup, name validation, destination rules,
// a full scaffold into a temp dir, tarball contents, and a packed-tarball npx run.
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import process from "node:process";
import { createRequire } from "node:module";
import fsSync from "node:fs";

const require = createRequire(import.meta.url);
/**
 * Use npm's JS entrypoints directly so no shell is involved on Windows.
 * Global npm installs sit next to the node executable; local ones resolve normally.
 */
function resolveCli(rel) {
  const candidates = [
    path.join(path.dirname(process.execPath), rel),
    path.join(path.dirname(process.execPath), "node_modules", rel.replace(/[\\/]/g, path.sep)),
  ];
  for (const candidate of candidates) {
    try {
      fsSync.accessSync(candidate);
      return candidate;
    } catch {
      // try next
    }
  }
  try {
    return require.resolve(rel);
  } catch {
    return null;
  }
}
const NPM_CLI = resolveCli("npm/bin/npm-cli.js");
const NPX_CLI = resolveCli("npm/bin/npx-cli.js");
if (!NPM_CLI) {
  console.error("Could not locate npm's npm-cli.js; reinstall Node.js or run tests under npm-managed Node.");
  process.exit(1);
}

import { validateProjectName } from "../src/utils.js";
import {
  assertFreshDestination,
  copyTemplate,
  restoreGitignore,
  applyProjectName,
  TEMPLATE_DIR,
} from "../src/scaffold.js";

const PACKAGE_ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));

function check(pass, label, detail = "") {
  console.log(`${pass ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!pass) process.exitCode = 1;
}

async function exists(p) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

async function testPackageJsonFiles() {
  for (const file of ["package.json", "template/package.json"]) {
    try {
      const pkg = JSON.parse(await fs.readFile(path.join(PACKAGE_ROOT, file), "utf8"));
      check(true, `${file} parses`);
      if (file === "package.json") {
        check(pkg.name === "@meghpatel-007/next-starter", "root package name", pkg.name);
        check(
          pkg.bin && Object.values(pkg.bin).every((v) => v.startsWith("./bin/")),
          "bin points into bin/"
        );
      } else {
        check(pkg.name === "Next-starter", "template package name intact", pkg.name);
        check(typeof pkg.dependencies === "object", "template keeps its dependencies");
        check(!("cn" in pkg.dependencies), "template no longer depends on 'cn'");
        check(
          "clsx" in pkg.dependencies && "tailwind-merge" in pkg.dependencies,
          "clsx + tailwind-merge present"
        );
      }
    } catch (error) {
      check(false, `${file} parses`, error.message);
    }
  }
}

async function testCliStartup() {
  const result = spawnSync(process.execPath, [path.join(PACKAGE_ROOT, "bin", "index.js"), "--help"], {
    cwd: os.tmpdir(),
    encoding: "utf8",
  });
  check(result.status === 0, "CLI starts (--help exits 0)", result.stderr?.trim());
  check((result.stdout ?? "").includes("Usage:"), "--help prints usage");
  const version = spawnSync(process.execPath, [path.join(PACKAGE_ROOT, "bin", "index.js"), "--version"], {
    encoding: "utf8",
  });
  check(
    version.status === 0 && /^\d+\.\d+\.\d+\s*$/.test(version.stdout ?? ""),
    "--version prints semver",
    version.stdout?.trim()
  );
  const bad = spawnSync(process.execPath, [path.join(PACKAGE_ROOT, "bin", "index.js"), "--bogus"], {
    encoding: "utf8",
  });
  check(bad.status !== 0 && (bad.stdout + bad.stderr).includes("Unknown option"), "unknown flag rejected");
}

async function testNameValidation() {
  const cases = [
    ["my-app", null],
    ["@acme/my-app", null],
    ["My App", "lowercase and spaces"],
    ["my_app", null],
    [".hidden", "leading dot"],
    ["_x", "leading underscore"],
    ["-lead", "leading hyphen"],
    ["node_modules", "reserved name"],
    ["favicon.ico", "reserved name"],
    ["fs", "builtin Node module"],
    ["", "empty string"],
    ["@alone", "incomplete scope"],
    ["a".repeat(215), "too long"],
  ];
  for (const [input, note] of cases) {
    const error = validateProjectName(input);
    if (note === null) {
      check(error === null, `name "${input}" is valid`, error || "");
    } else {
      check(Boolean(error), `invalid name rejected (: ${note})`, error || "accepted :(");
    }
  }
}

async function testDestinationValidation() {
  const tmp = await fs.mkdtemp(path.join(os.tmpdir(), "nextstarter-dest-"));
  const freshDir = path.join(tmp, "fresh");
  check(
    (await assertFreshDestination(tmp, "fresh")) === freshDir,
    "missing destination resolves to joined path"
  );
  await fs.mkdir(freshDir);
  check((await assertFreshDestination(tmp, "fresh")) === freshDir, "empty existing dir allowed");
  await fs.mkdir(path.join(freshDir, "keep-me"));
  try {
    await assertFreshDestination(tmp, "fresh");
    check(false, "non-empty dir refused");
  } catch {
    check(true, "non-empty dir refused");
  }
  try {
    await assertFreshDestination(tmp, ".");
    check(false, "current directory refused");
  } catch {
    check(true, "current directory refused");
  }
  const filePath = path.join(tmp, "asfile");
  await fs.writeFile(filePath, "x");
  try {
    await assertFreshDestination(tmp, "asfile");
    check(false, "file destination refused");
  } catch {
    check(true, "file destination refused");
  }
  await fs.rm(tmp, { recursive: true, force: true });
}

async function testScaffold() {
  const tmp = await fs.mkdtemp(path.join(os.tmpdir(), "nextstarter-scaffold-"));
  const dest = await assertFreshDestination(tmp, "test-app");
  await copyTemplate(dest);
  await restoreGitignore(dest);
  await applyProjectName(dest, "@acme/test-app");

  const mustExist = [
    "package.json",
    ".gitignore",
    "next.config.ts",
    "tsconfig.json",
    "eslint.config.mjs",
    "postcss.config.mjs",
    "components.json",
    "src/app/page.tsx",
    "src/app/layout.tsx",
    "src/app/globals.css",
    "src/components/ui/button.tsx",
    "src/config/site.ts",
    "src/proxy.ts",
    "public/favicon.png",
    "LICENSE",
    "README.md",
  ];
  for (const rel of mustExist) {
    check(await exists(path.join(dest, ...rel.split("/"))), `copied ${rel}`);
  }
  const mustNotExist = [
    "node_modules",
    ".next",
    "bun.lock",
    "package-lock.json",
    "_gitignore",
    "tsconfig.tsbuildinfo",
  ];
  for (const rel of mustNotExist) {
    check(!(await exists(path.join(dest, ...rel.split("/")))), `excluded ${rel}`);
  }
  const pkg = JSON.parse(await fs.readFile(path.join(dest, "package.json"), "utf8"));
  check(pkg.name === "@acme/test-app", "generated package name substituted", pkg.name);
  const gitignore = await fs.readFile(path.join(dest, ".gitignore"), "utf8");
  check(gitignore.includes("/node_modules"), ".gitignore restored with ignore rules");
  const sentinel = await fs.readFile(path.join(TEMPLATE_DIR, "_gitignore"), "utf8");
  check(gitignore === sentinel, ".gitignore matches template sentinel");
  check(
    (await fs.readFile(path.join(dest, "LICENSE"), "utf8")).includes("ShadcnStore"),
    "LICENSE copied into project"
  );

  const fileCount = async (dir) => {
    const out = [];
    for (const e of await fs.readdir(dir, { withFileTypes: true })) {
      if (e.isDirectory()) out.push(...(await fileCount(path.join(dir, e.name))));
      else out.push(e.name);
    }
    return out;
  };
  const srcFiles = await fileCount(path.join(PACKAGE_ROOT, "template", "src"));
  const destFiles = await fileCount(path.join(dest, "src"));
  check(
    srcFiles.length === destFiles.length,
    "all src files copied",
    `${destFiles.length}/${srcFiles.length}`
  );

  await fs.rm(tmp, { recursive: true, force: true });
}

async function loadPackedList(extraArgs, cwd = PACKAGE_ROOT) {
  const result = spawnSync(process.execPath, [NPM_CLI, "pack", "--json", ...extraArgs], {
    cwd,
    encoding: "utf8",
  });
  if (result.status !== 0) {
    check(false, "npm pack --dry-run", result.stderr?.slice(0, 400));
    return null;
  }
  return JSON.parse(result.stdout);
}

async function testTarballContents() {
  const parsed = await loadPackedList(["--dry-run"]);
  if (!parsed) return;
  const files = parsed[0].files.map((f) => f.path.replace(/\\/g, "/"));
  for (const wanted of ["bin/index.js", "src/cli.js", "src/utils.js", "src/scaffold.js", "src/install.js", "src/git.js", "project?.placeholder" ].slice(0, 6)) {
    check(files.includes(wanted), `tarball includes ${wanted}`);
  }
  const forbidden = [
    "template/node_modules",
    "template/.next",
    "template/bun.lock",
    "template/tsconfig.tsbuildinfo",
    "template/package-lock.json",
    "template/.env",
  ];
  for (const item of forbidden) {
    check(
      !files.some((f) => f === item || f.startsWith(item + "/")),
      `tarball excludes ${item}`
    );
  }
  check(files.includes("template/_gitignore"), "tarball includes _gitignore sentinel");
  check(files.includes("LICENSE"), "tarball includes LICENSE");
  check(files.includes("README.md"), "tarball includes README.md");

  const binIndex = await fs.readFile(path.join(PACKAGE_ROOT, "bin", "index.js"), "utf8");
  check(binIndex.startsWith("#!/usr/bin/env node"), "bin shebang present");
  check(parsed[0].entryCount < 1200, "tarball file count sane", `entryCount=${parsed[0].entryCount}`);
  await fs.writeFile(path.join(PACKAGE_ROOT, "pack-manifest.json"), JSON.stringify(parsed, null, 2));
}

async function testPackedTarballRun() {
  const tmp = await fs.mkdtemp(path.join(os.tmpdir(), "nextstarter-pack-"));
  const pkgDir = path.join(tmp, "proj");
  const installDir = path.join(pkgDir, "node_modules", "@meghpatel-007", "next-starter");
  await fs.mkdir(pkgDir, { recursive: true });
  const parsed = await loadPackedList([`--pack-destination=${pkgDir}`]);
  if (!parsed) {
    await fs.rm(tmp, { recursive: true, force: true });
    return;
  }
  // Equivalent of `npx <tarball>`: install the tarball like npm does for npx, then run the bin.
  const cli = spawnSync(process.execPath, [NPM_CLI, "install", "--no-save", path.join(pkgDir, parsed[0].filename)], {
    cwd: pkgDir,
    encoding: "utf8",
  });
  if (cli.status !== 0) {
    check(false, "install tarball like npm exec would", (cli.stderr ?? "").slice(0, 400));
    await fs.rm(tmp, { recursive: true, force: true });
    return;
  }
  check(await exists(path.join(installDir, "bin", "index.js")), "tarball bin present after install");
  // the CLI writes into its cwd (pkgDir), like a real user invocation
  const dest = path.join(pkgDir, "my-app");
  const run = spawnSync(
    process.execPath,
    [path.join(installDir, "bin", "index.js"), "my-app", "--no-install", "--no-git"],
    { cwd: pkgDir, encoding: "utf8", windowsHide: true }
  );
  check(
    run.status === 0,
    "installed tarball runs (--no-install --no-git)",
    (run.stdout + run.stderr ?? "").slice(0, 400)
  );
  check(await exists(path.join(dest, ".gitignore")), "tarball-run: .gitignore restored");
  check(!(await exists(path.join(dest, "_gitignore"))), "tarball-run: _gitignore sentinel removed");
  check(!(await exists(path.join(dest, ".npmignore"))), "tarball-run: .npmignore not copied into project");
  const pkg = JSON.parse(await fs.readFile(path.join(dest, "package.json"), "utf8"));
  check(pkg.name === "my-app", "tarball-run: name substituted");
  await fs.rm(tmp, { recursive: true, force: true });
}

await testPackageJsonFiles();
await testCliStartup();
await testNameValidation();
await testDestinationValidation();
await testScaffold();
await testTarballContents();
await testPackedTarballRun();

console.log(process.exitCode === 1 ? "\nSOME CHECKS FAILED" : "\nALL CHECKS PASSED");
process.exit(process.exitCode ?? 0);
