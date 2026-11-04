import { spawnSync, spawn } from "node:child_process";
import process from "node:process";

export const PACKAGE_MANAGERS = ["npm", "pnpm", "bun"];

export function isPackageManagerAvailable(pm) {
  if (!PACKAGE_MANAGERS.includes(pm)) return false;
  // pm comes from an internal whitelist, so this string is fixed; on Windows
  // npm/pnpm are .cmd shims which Node refuses to spawn without a shell.
  const result = spawnSync(`${pm} --version`, {
    stdio: "ignore",
    encoding: "utf8",
    shell: true,
    windowsHide: true,
  });
  return !result.error && result.status === 0;
}

/** Install template dependencies. Returns { ok } or { ok:false, reason }. */
export async function installDependencies(dest, pm) {
  if (!PACKAGE_MANAGERS.includes(pm)) {
    return {
      ok: false,
      reason: `Unknown package manager "${pm}". Supported: ${PACKAGE_MANAGERS.join(", ")}.`,
    };
  }
  if (!isPackageManagerAvailable(pm)) {
    return {
      ok: false,
      reason: `"${pm}" was not found on PATH. Install it, or run the install step manually.`,
    };
  }
  return await new Promise((resolve) => {
    const child = spawn(`${pm} install`, {
      cwd: dest,
      stdio: "inherit",
      shell: true,
      windowsHide: true,
    });
    child.on("close", (code) => {
      if (code === 0) return resolve({ ok: true });
      resolve({
        ok: false,
        reason: `"${pm} install" exited with code ${code}. The project files were kept; run "${pm} install" inside the project to retry.`,
      });
    });
    child.on("error", (error) => {
      resolve({ ok: false, reason: error.message });
    });
  });
}

export function devCommand(pm) {
  return pm === "pnpm" ? "pnpm dev" : pm === "bun" ? "bun dev" : "npm run dev";
}
