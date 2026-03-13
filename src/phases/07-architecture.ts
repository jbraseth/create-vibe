import path from "node:path";
import fse from "fs-extra";
import { ensureDir } from "../utils/fs.js";
import * as log from "../utils/log.js";
import type { ProjectConfig } from "../types.js";

const DIRS = [
  "src/lib/core",
  "src/lib/components/shared",
  "src/lib/features",
  "src/lib/server",
];

const ESLINT_BOUNDARY_RULES = `
// Architecture boundary rules (create-vibe)
// $lib/core cannot import from $lib/features or $lib/server
// $lib/features/* cannot import from other $lib/features/*
`;

export async function setupArchitecture(config: ProjectConfig) {
  // Create directory structure
  for (const dir of DIRS) {
    const fullPath = path.join(config.targetDir, dir);
    await ensureDir(fullPath);
    // Add .gitkeep so empty dirs are tracked
    const gitkeep = path.join(fullPath, ".gitkeep");
    if (!(await fse.pathExists(gitkeep))) {
      await fse.writeFile(gitkeep, "");
    }
  }
  log.step("Created architecture directories");

  // Append boundary rules comment to eslint.config.js
  const eslintPath = path.join(config.targetDir, "eslint.config.js");
  if (await fse.pathExists(eslintPath)) {
    let content = await fse.readFile(eslintPath, "utf-8");
    content += ESLINT_BOUNDARY_RULES;
    await fse.writeFile(eslintPath, content);
    log.step("Added architecture boundary rules to eslint.config.js");
  }

  // Note: sv create already sets up runes mode via vitePlugin.dynamicCompileOptions
  // and tsconfig.json already has strict: true
  log.step("Architecture setup complete");
}
