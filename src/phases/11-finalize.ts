import path from "node:path";
import { run } from "../utils/exec.js";
import { getInstallCommand } from "../utils/detect-pm.js";
import * as log from "../utils/log.js";
import type { ProjectConfig } from "../types.js";

export async function finalize(config: ProjectConfig) {
  // Single install pass
  const [cmd, ...args] = getInstallCommand(config.packageManager).split(" ");
  await run(cmd, args, {
    cwd: config.targetDir,
    label: `Installing dependencies with ${config.packageManager}`,
  });

  // Git init + initial commit
  await run("git", ["init"], {
    cwd: config.targetDir,
    label: "Initializing git repository",
  });

  await run("git", ["add", "-A"], {
    cwd: config.targetDir,
  });

  await run("git", ["commit", "-m", "Initial scaffold from create-vibe"], {
    cwd: config.targetDir,
  });

  log.success("Git repository initialized with initial commit");

  // Print summary
  log.outro(`Your project is ready!

  cd ${config.name}
  ${config.packageManager === "npm" ? "npm run" : config.packageManager} dev

  Next steps:
  • npx convex dev          — start Convex backend
  • ${config.packageManager === "npm" ? "npm run" : config.packageManager} storybook       — component development
  • ${config.packageManager === "npm" ? "npm run" : config.packageManager} test            — run tests
  • Read CLAUDE.md          — architecture & conventions`);
}
