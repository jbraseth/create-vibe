import fse from "fs-extra";
import * as log from "./utils/log.js";
import { createSvelteKit } from "./phases/01-create-sveltekit.js";
import { setupBetterAuth } from "./phases/02-better-auth.js";
import { setupShadcn } from "./phases/03-shadcn.js";
import { setupConvex } from "./phases/04-convex.js";
import { setupSuperforms } from "./phases/05-superforms.js";
import { setupDotLottie } from "./phases/06-dotlottie.js";
import { setupArchitecture } from "./phases/07-architecture.js";
import { addClaudeMd } from "./phases/08-claude-md.js";
import { setupAspis } from "./phases/09-aspis.js";
import { setupSpecKit } from "./phases/10-spec-kit.js";
import { finalize } from "./phases/11-finalize.js";
import type { ProjectConfig } from "./types.js";

export async function main(config: ProjectConfig) {
  // Guard: target directory must not exist
  if (await fse.pathExists(config.targetDir)) {
    throw new Error(`Directory "${config.name}" already exists.`);
  }

  log.intro(config.name);

  // Phase 1: Create SvelteKit base with sv-supported add-ons
  await createSvelteKit(config);

  // Phase 2: Better Auth (manual, Convex-first — no drizzle)
  await setupBetterAuth(config);

  // Phase 3: shadcn-svelte
  await setupShadcn(config);

  // Phase 4: Convex
  await setupConvex(config);

  // Phase 5: Superforms + Formsnap + Zod
  await setupSuperforms(config);

  // Phase 6: dotLottie
  await setupDotLottie(config);

  // Phase 7: Architecture structure + ESLint boundaries
  await setupArchitecture(config);

  // Phase 8: CLAUDE.md
  await addClaudeMd(config);

  // Phase 9: ASPIS governance
  await setupAspis(config);

  // Phase 10: GitHub Spec Kit
  await setupSpecKit(config);

  // Phase 11: Finalize (install, git init, summary)
  await finalize(config);
}
