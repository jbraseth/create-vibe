import fse from "fs-extra";
import * as log from "./utils/log.js";
import { createSvelteKit } from "./phases/01-create-sveltekit.js";
import { setupArchitecture } from "./phases/07-architecture.js";
import { addClaudeMd } from "./phases/08-claude-md.js";
import { finalize } from "./phases/11-finalize.js";
import type { ProjectConfig } from "./types.js";

export async function main(config: ProjectConfig) {
  // Guard: target directory must not exist
  if (await fse.pathExists(config.targetDir)) {
    throw new Error(`Directory "${config.name}" already exists.`);
  }

  log.intro(config.name);

  // Phase 1+2: Create SvelteKit base with all sv-supported add-ons
  await createSvelteKit(config);

  // Phase 7: Architecture structure + ESLint boundaries
  await setupArchitecture(config);

  // Phase 8: CLAUDE.md
  await addClaudeMd(config);

  // Phase 11: Finalize (install, git init, summary)
  await finalize(config);
}
