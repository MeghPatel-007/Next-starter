import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";
import * as clack from "@clack/prompts";
import { validateProjectName } from "./utils.js";
import {
  assertFreshDestination,
  applyProjectName,
  copyTemplate,
  restoreGitignore,
} from "./scaffold.js";
import {
  PACKAGE_MANAGERS,
  isPackageManagerAvailable,
  installDependencies,
  devCommand,
} from "./install.js";
import { initGit, gitInitInstructions } from "./git.js";

const PACKAGE_ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));

async function getVersion() {
  const pkg = JSON.parse(await fs.readFile(path.join(PACKAGE_ROOT, "package.json"), "utf8"));
  return pkg.version;
}

const usage = `
Usage: npx @meghpatel-007/next-starter <project-name> [options]

Options:
  --pm <npm|pnpm|bun>         Install dependencies with this package manager
  --install / --no-install    Install template dependencies (default: ask)
  --git / --no-git            Initialize a Git repository (default: ask)
  --version, -v               Print version
  --help, -h                  Print this help
`.trim();

function parseArgs(argv) {
  const args = { name: null, pm: null, install: null, git: null, help: false, version: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    switch (arg) {
      case "help":
      case "--help":
      case "-h":
        args.help = true;
        break;
      case "version":
      case "--version":
      case "-v":
        args.version = true;
        break;
      case "--pm": {
        const value = argv[++i];
        if (!value || !PACKAGE_MANAGERS.includes(value)) {
          throw new Error(`--pm expects one of: ${PACKAGE_MANAGERS.join(", ")}`);
        }
        args.pm = value;
        break;
      }
      case "--install":
        args.install = true;
        break;
      case "--no-install":
        args.install = false;
        break;
      case "--git":
        args.git = true;
        break;
      case "--no-git":
        args.git = false;
        break;
      default:
        if (arg.startsWith("--")) throw new Error(`Unknown option: ${arg}\n\n${usage}`);
        if (args.name !== null) throw new Error(`Unexpected argument: ${arg}\n\n${usage}`);
        args.name = arg;
    }
  }
  return args;
}

const PACKAGE_MANAGER_LABELS = { npm: "npm", pnpm: "pnpm", bun: "Bun" };

/** Detect which package manager invoked us (npx / pnpm dlx / bunx). */
function detectPackageManager() {
  const userAgent = process.env.npm_config_user_agent ?? "";
  const agent = userAgent.split(" ")[0] ?? "";
  const match = agent.match(/^(npm|pnpm|bun)\//);
  return match ? match[1] : null;
}

function cancelled(clack, value) {
  if (clack.isCancel(value)) {
    clack.cancel("Cancelled.");
    return true;
  }
  return false;
}

function bail() {
  process.exitCode = 1;
}

export async function runCli(argv = process.argv.slice(2)) {
  let args;
  try {
    args = parseArgs(argv);
  } catch (error) {
    console.error(error.message);
    bail();
    return;
  }

  if (args.help) {
    console.log(usage);
    return;
  }
  if (args.version) {
    console.log(await getVersion());
    return;
  }

  clack.intro("next-starter");

  let name = args.name;
  if (name !== null) {
    const invalid = validateProjectName(name);
    if (invalid) {
      clack.cancel(invalid);
      bail();
      return;
    }
  }

  // Without a TTY we cannot ask questions; tell the user which flags to pass instead.
  const canAsk = Boolean(process.stdout.isTTY);
  const needsAsk = args.install === null || args.git === null || (args.install && args.pm === null);

  if (name === null) {
    if (!canAsk) {
      clack.cancel(`No project name given.\n\n${usage}`);
      bail();
      return;
    }
    name = await clack.text({
      message: "What should the project be called?",
      placeholder: "my-app",
      validate: (value) => {
        if (!value || value.trim().length === 0) return "Project name cannot be empty.";
        const invalid = validateProjectName(value.trim());
        return invalid ?? undefined;
      },
    });
    if (cancelled(clack, name)) return;
    name = name.trim();
  }

  if (needsAsk && !canAsk) {
    // Fall back to sensible defaults instead of failing: prefer the package
    // manager whose agent launched us (npx -> npm, bunx -> bun, pnpm dlx -> pnpm).
    if (install === true && pm === null) pm = detectPackageManager() ?? "npm";
    if (install === null) install = true;
    if (doGit === null) doGit = true;
    clack.log.info("Non-interactive shell: installing with default answers.");
  }

  let install = args.install;
  let pm = args.pm;
  let doGit = args.git;

  if (install === null) {
    install = await clack.confirm({ message: "Install dependencies after scaffolding?", initialValue: true });
    if (cancelled(clack, install)) return;
  }
  if (install && pm === null) {
    const preferred = detectPackageManager();
    pm = await clack.select({
      message: "Which package manager should install dependencies?",
      options: PACKAGE_MANAGERS.map((value) => ({
        value,
        label: PACKAGE_MANAGER_LABELS[value],
        hint: value === preferred ? "detected" : undefined,
        disabled: !isPackageManagerAvailable(value) ? "not installed" : undefined,
      })),
    });
    if (cancelled(clack, pm)) return;
  }
  if (doGit === null) {
    doGit = await clack.confirm({ message: "Initialize a Git repository?", initialValue: true });
    if (cancelled(clack, doGit)) return;
  }

  let dest;
  try {
    dest = await assertFreshDestination(process.cwd(), name);
  } catch (error) {
    clack.cancel(error.message);
    bail();
    return;
  }

  const scaffoldSpinner = clack.spinner();
  try {
    scaffoldSpinner.start(`Scaffolding "${name}" from template`);
    await copyTemplate(dest);
    await restoreGitignore(dest);
    await applyProjectName(dest, name);
    scaffoldSpinner.stop("Template copied.");
  } catch (error) {
    scaffoldSpinner.stop("Scaffolding failed.", 1);
    clack.cancel(error.message ?? String(error));
    bail();
    return;
  }

  if (doGit) {
    if (initGit(dest)) {
      clack.log.step("Git repository initialized.");
    } else {
      clack.log.warn(gitInitInstructions());
    }
  }

  const nextSteps = [`  cd ${name}`];
  if (install) {
    const result = await installDependencies(dest, pm);
    if (!result.ok) {
      clack.log.error(result.reason);
      nextSteps.push(`  ${pm} install`);
      bail();
    } else {
      clack.log.step(`Dependencies installed with ${pm}.`);
    }
  } else {
    clack.log.info("Dependencies were not installed. Run these when ready:");
    nextSteps.push(`  ${PACKAGE_MANAGERS.map((m) => `${m} install`).join("   or   ")}`);
  }
  nextSteps.push(`      ${devCommand(pm ?? detectPackageManager() ?? "npm")}`, "");

  clack.outro(`Project "${name}" created successfully.\n${nextSteps.join("\n")}`);
}
