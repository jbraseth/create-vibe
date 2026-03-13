import { Command } from "commander";
import { main } from "./index.js";
import { detectPackageManager } from "./utils/detect-pm.js";
import * as log from "./utils/log.js";
import path from "node:path";

const program = new Command();

program
  .name("create-vibe")
  .description("Scaffold an opinionated SvelteKit project for AI-assisted development")
  .version("0.1.0")
  .argument("<project-name>", "Name of the project to create")
  .option("--dry-run", "Show what would be done without making changes", false)
  .action(async (projectName: string, opts: { dryRun: boolean }) => {
    const pm = detectPackageManager();
    const targetDir = path.resolve(process.cwd(), projectName);

    try {
      await main({
        name: projectName,
        targetDir,
        packageManager: pm,
      });
    } catch (err) {
      log.error(err instanceof Error ? err.message : String(err));
      process.exit(1);
    }
  });

program.parse();
