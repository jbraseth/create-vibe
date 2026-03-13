import type { ProjectConfig } from "../types.js";

export function detectPackageManager(): ProjectConfig["packageManager"] {
  const agent = process.env.npm_config_user_agent;
  if (!agent) return "npm";

  if (agent.startsWith("pnpm")) return "pnpm";
  if (agent.startsWith("yarn")) return "yarn";
  if (agent.startsWith("bun")) return "bun";

  return "npm";
}

export function getInstallCommand(pm: ProjectConfig["packageManager"]): string {
  return pm === "npm" ? "npm install" : `${pm} install`;
}

export function getRunCommand(pm: ProjectConfig["packageManager"]): string {
  return pm === "npm" ? "npx" : pm === "bun" ? "bunx" : `${pm} dlx`;
}
