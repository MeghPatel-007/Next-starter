import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";

const packageRoot = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
export const TEMPLATE_DIR = path.join(packageRoot, "template");

const EXCLUDED_FILE_NAMES = new Set([
  "bun.lock",
  "package-lock.json",
  "pnpm-lock.yaml",
  "yarn.lock",
]);

const EXCLUDED_DIR_NAMES = new Set([
  "node_modules",
  ".next",
  ".git",
  ".vercel",
  "coverage",
  ".turbo",
  ".cache",
]);

function isExcludedFile(sourcePath) {
  const base = path.basename(sourcePath);
  if (base.toLowerCase().startsWith(".env")) return true;
  // .npmignore only controls npm packaging of the shipped package
  if (base === ".npmignore") return true;
  if (base.endsWith(".tsbuildinfo")) return true;
  return EXCLUDED_FILE_NAMES.has(base);
}

/**
 * Recursively copy the template into dest, skipping build artifacts,
 * lockfiles, dependencies, caches and local env secrets.
 */
export async function copyTemplate(dest) {
  await fs.cp(TEMPLATE_DIR, dest, {
    recursive: true,
    filter: async (source) => {
      if (path.relative(TEMPLATE_DIR, source) === "") return true;
      const stat = await fs.stat(source);
      if (stat.isDirectory()) {
        return !EXCLUDED_DIR_NAMES.has(path.basename(source));
      }
      return !isExcludedFile(source);
    },
  });
}

/** Restore the npm-safe `_gitignore` sentinel as `.gitignore` in the generated project. */
export async function restoreGitignore(dest) {
  const sentinel = path.join(dest, "_gitignore");
  const gitignore = path.join(dest, ".gitignore");
  try {
    const content = await fs.readFile(sentinel, "utf8");
    await fs.writeFile(gitignore, content);
  } catch (error) {
    // "Running from a repo checkout": template/.gitignore is present as the real
    // file and no _gitignore sentinel is shipped, so fs.cp already wrote .gitignore.
    try {
      await fs.access(gitignore);
    } catch {
      throw new Error("Could not restore .gitignore in the generated project.", { cause: error });
    }
    return;
  }
  await fs.rm(sentinel, { force: true });
}

/** The generated project keeps the template's deps/scripts; only its name changes. */
export async function applyProjectName(dest, name) {
  const pkgPath = path.join(dest, "package.json");
  const pkg = JSON.parse(await fs.readFile(pkgPath, "utf8"));
  pkg.name = name;
  await fs.writeFile(pkgPath, JSON.stringify(pkg, null, 2) + "\n");
}

export async function assertFreshDestination(root, folder) {
  const dest = path.resolve(root, folder);
  if (path.parse(dest).root === path.normalize(dest)) {
    throw new Error(`"${folder}" resolves to a drive root. Choose a project folder name, not a disk root.`);
  }
  if (dest === process.cwd()) {
    throw new Error("Destination resolves to the current directory. Use a new folder name.");
  }
  let entries;
  try {
    entries = await fs.readdir(dest);
  } catch (error) {
    if (error.code === "ENOENT") return dest;
    if (error.code === "ENOTDIR") {
      throw new Error(`"${dest}" exists and is a file. Choose a different project name.`);
    }
    if (error.code === "EACCES" || error.code === "EPERM") {
      throw new Error(
        `Permission denied reading "${dest}". Check folder permissions or pick another location.`
      );
    }
    throw error;
  }
  if (entries.length > 0) {
    throw new Error(
      `Destination "${dest}" already exists and is not empty. Refusing to overwrite existing files.`
    );
  }
  return dest;
}
