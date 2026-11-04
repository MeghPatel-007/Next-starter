import { builtinModules } from "node:module";

// npm package-name rules for newly created packages (mirrors validate-npm-package-name).
const FORBIDDEN_NAMES = new Set(["node_modules", "favicon.ico"]);
const NAME_PATTERN = /^[a-z0-9][a-z0-9-._]*[a-z0-9]$|^[a-z0-9]$/;

function checkPart(part, label) {
  if (part.length === 0) return `${label} cannot be empty.`;
  if (part.length > 214) return `${label} must be at most 214 characters long.`;
  if (part !== part.toLowerCase()) {
    return `${label} must be lowercase (npm package names are lowercase only).`;
  }
  if (part.startsWith(".") || part.startsWith("_")) {
    return `${label} cannot start with a dot or an underscore.`;
  }
  if (!NAME_PATTERN.test(part)) {
    return `${label} may only contain lowercase letters, digits, hyphens, dots, and underscores, and cannot start or end with a hyphen or dot.`;
  }
  return null;
}

export function validateProjectName(input) {
  const raw = (input ?? "").trim();
  if (raw.length === 0) return "Project name cannot be empty.";

  const name = raw.startsWith("@") ? raw : raw;

  let scope = null;
  let pkgName = name;
  if (raw.startsWith("@")) {
    const withoutAt = raw.slice(1);
    const slashIndex = withoutAt.indexOf("/");
    if (slashIndex === -1 || slashIndex === 0 || slashIndex === withoutAt.length - 1) {
      return 'Scoped names must look like @scope/project-name (for example @acme/dashboard).';
    }
    scope = withoutAt.slice(0, slashIndex);
    pkgName = withoutAt.slice(slashIndex + 1);
    if (scope.startsWith(".") || scope.startsWith("_")) {
      return "Scope name cannot start with a dot or an underscore.";
    }
    if (/\s|[A-Z]/.test(scope)) {
      return "Scope name must be lowercase and cannot contain spaces or uppercase letters.";
    }
  }

  if (/\s/.test(pkgName)) {
    return "Project name cannot contain spaces. Use hyphens instead.";
  }

  for (const [part, label] of [
    [scope, "Scope name"],
    [pkgName, "Project name"],
  ]) {
    if (part === null) continue;
    const error = checkPart(part, label);
    if (error) return error;
  }

  if (FORBIDDEN_NAMES.has(pkgName)) {
    return `"${pkgName}" is not allowed as a project name.`;
  }
  if (builtinModules.includes(pkgName) || builtinModules.includes(`node:${pkgName}`)) {
    return `"${pkgName}" conflicts with a built-in Node.js module name.`;
  }
  return null;
}

export function isValidProjectName(input) {
  return validateProjectName(input) === null;
}
