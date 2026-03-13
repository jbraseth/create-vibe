import { run } from "../utils/exec.js";
import type { ProjectConfig } from "../types.js";

/**
 * Creates SvelteKit project with all sv-supported add-ons in a single command.
 * This avoids interactive prompts by passing addon options inline.
 */
export async function createSvelteKit(config: ProjectConfig) {
  await run("npx", [
    "sv", "create", config.targetDir,
    "--template", "minimal",
    "--types", "ts",
    "--no-install",
    "--add",
    "tailwindcss=plugins:none",
    "eslint",
    "prettier",
    "vitest=usages:unit",
    "playwright",
    "storybook",
    "drizzle=database:sqlite+client:better-sqlite3",
    "better-auth=demo:none",
  ], {
    label: "Creating SvelteKit project with add-ons",
  });
}
