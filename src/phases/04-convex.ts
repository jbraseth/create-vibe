import path from "node:path";
import fse from "fs-extra";
import { ensureDir, patchJson, copyTemplate } from "../utils/fs.js";
import * as log from "../utils/log.js";
import type { ProjectConfig } from "../types.js";

export async function setupConvex(config: ProjectConfig) {
  const { targetDir, name } = config;

  // Add deps to package.json
  await patchJson(path.join(targetDir, "package.json"), (pkg) => {
    const deps = (pkg.dependencies as Record<string, string>) ?? {};
    deps["convex"] = "^1.21.0";
    deps["convex-svelte"] = "^0.0.12";
    const scripts = (pkg.scripts as Record<string, string>) ?? {};
    scripts["dev:convex"] = "convex dev";
    scripts["deploy:convex"] = "convex deploy";
    return { ...pkg, dependencies: deps, scripts };
  });

  // Copy convex templates
  await ensureDir(path.join(targetDir, "convex"));
  await copyTemplate("convex/schema.ts", path.join(targetDir, "convex", "schema.ts"));

  // Copy client helper
  await ensureDir(path.join(targetDir, "src", "lib", "server"));
  await copyTemplate("lib/server/convex.ts", path.join(targetDir, "src", "lib", "server", "convex.ts"));

  // Add .env.example entries for Convex
  const envExamplePath = path.join(targetDir, ".env.example");
  let envContent = "";
  if (await fse.pathExists(envExamplePath)) {
    envContent = await fse.readFile(envExamplePath, "utf-8");
  }
  if (!envContent.includes("CONVEX_URL")) {
    envContent += "\n# Convex\nCONVEX_URL=\n";
    await fse.writeFile(envExamplePath, envContent.trim() + "\n");
  }

  log.step("Configured Convex");
}
