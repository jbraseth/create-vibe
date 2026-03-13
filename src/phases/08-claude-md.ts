import path from "node:path";
import { copyTemplateFile } from "../utils/fs.js";
import * as log from "../utils/log.js";
import type { ProjectConfig } from "../types.js";

export async function addClaudeMd(config: ProjectConfig) {
  await copyTemplateFile(
    "CLAUDE.md",
    path.join(config.targetDir, "CLAUDE.md"),
    { projectName: config.name }
  );
  log.step("Added CLAUDE.md");
}
