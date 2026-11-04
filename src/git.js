import { spawnSync } from "node:child_process";
import process from "node:process";

/**
 * Run `git init` in the generated project. Argument arrays only - never shell
 * string concatenation - so paths with spaces stay safe.
 */
export function initGit(dest) {
  const result = spawnSync("git", ["init"], {
    cwd: dest,
    stdio: "inherit",
    shell: false,
    windowsHide: true,
  });
  if (result.error) {
    return false;
  }
  return result.status === 0;
}

export function gitInitInstructions() {
  return "Git was not initialized. You can do it later with:\n  cd <project>\n  git init";
}

export default { initGit };
