import path from "node:path";
import { ensureDir, patchJson, copyTemplate } from "../utils/fs.js";
import * as log from "../utils/log.js";
import type { ProjectConfig } from "../types.js";

export async function setupSuperforms(config: ProjectConfig) {
  const { targetDir } = config;

  // Add deps to package.json
  await patchJson(path.join(targetDir, "package.json"), (pkg) => {
    const deps = (pkg.dependencies as Record<string, string>) ?? {};
    deps["sveltekit-superforms"] = "^2.22.1";
    deps["formsnap"] = "^2.0.0";
    deps["zod"] = "^3.24.0";
    return { ...pkg, dependencies: deps };
  });

  // Copy example form schema
  await ensureDir(path.join(targetDir, "src", "lib", "forms"));
  await copyTemplate("lib/forms/schema.ts", path.join(targetDir, "src", "lib", "forms", "schema.ts"));
  await copyTemplate("lib/forms/ExampleForm.svelte", path.join(targetDir, "src", "lib", "forms", "ExampleForm.svelte"));

  // Copy example route
  await ensureDir(path.join(targetDir, "src", "routes", "example-form"));
  await copyTemplate("routes/example-form/+page.svelte", path.join(targetDir, "src", "routes", "example-form", "+page.svelte"));
  await copyTemplate("routes/example-form/+page.server.ts", path.join(targetDir, "src", "routes", "example-form", "+page.server.ts"));

  log.step("Configured Superforms + Formsnap + Zod");
}
