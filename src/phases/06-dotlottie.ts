import path from "node:path";
import { ensureDir, patchJson, copyTemplate } from "../utils/fs.js";
import * as log from "../utils/log.js";
import type { ProjectConfig } from "../types.js";

export async function setupDotLottie(config: ProjectConfig) {
  const { targetDir } = config;

  // Add dep to package.json
  await patchJson(path.join(targetDir, "package.json"), (pkg) => {
    const deps = (pkg.dependencies as Record<string, string>) ?? {};
    deps["@lottiefiles/dotlottie-svelte"] = "^0.9.0";
    return { ...pkg, dependencies: deps };
  });

  // Copy example component
  await ensureDir(path.join(targetDir, "src", "lib", "components", "shared"));
  await copyTemplate(
    "lib/components/shared/DotLottieExample.svelte",
    path.join(targetDir, "src", "lib", "components", "shared", "DotLottieExample.svelte")
  );

  log.step("Configured dotLottie");
}
