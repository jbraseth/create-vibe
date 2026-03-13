import path from "node:path";
import fse from "fs-extra";
import { ensureDir, patchJson } from "../utils/fs.js";
import * as log from "../utils/log.js";
import type { ProjectConfig } from "../types.js";

/**
 * Better Auth setup for Convex-first architecture.
 * No drizzle — auth validates via JWKS (customJwt provider) against Convex.
 * This is a NO-AI ZONE: we scaffold the config, user configures auth themselves.
 */
export async function setupBetterAuth(config: ProjectConfig) {
  const { targetDir } = config;

  // Add better-auth deps
  await patchJson(path.join(targetDir, "package.json"), (pkg) => {
    const deps = (pkg.dependencies as Record<string, string>) ?? {};
    deps["better-auth"] = "^1.5.0";
    deps["@convex-dev/better-auth"] = "^0.11.0";
    return { ...pkg, dependencies: deps };
  });

  // Create auth server config
  await ensureDir(path.join(targetDir, "src", "lib", "server"));
  await fse.writeFile(
    path.join(targetDir, "src", "lib", "server", "auth.ts"),
    `import { betterAuth } from "better-auth";

// Better Auth — NO-AI ZONE
// Configure auth manually. See: https://www.better-auth.com/docs
// For Convex integration: https://labs.convex.dev/better-auth
//
// Auth validates via JWKS (customJwt provider) against Convex.
// Do NOT use drizzle/prisma adapters — Convex is the source of truth.

export const auth = betterAuth({
  // TODO: Configure your auth providers and Convex adapter
  // See CLAUDE.md — auth is a no-AI zone
});
`
  );

  // Create auth client config
  await fse.writeFile(
    path.join(targetDir, "src", "lib", "auth-client.ts"),
    `import { createAuthClient } from "better-auth/svelte";

export const authClient = createAuthClient();
`
  );

  // Add env vars
  const envExamplePath = path.join(targetDir, ".env.example");
  let envContent = "";
  if (await fse.pathExists(envExamplePath)) {
    envContent = await fse.readFile(envExamplePath, "utf-8");
  }
  if (!envContent.includes("BETTER_AUTH_SECRET")) {
    envContent += `\n# Better Auth
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:5173
`;
    await fse.writeFile(envExamplePath, envContent.trim() + "\n");
  }

  // Also write a .env with placeholder
  const envPath = path.join(targetDir, ".env");
  let env = "";
  if (await fse.pathExists(envPath)) {
    env = await fse.readFile(envPath, "utf-8");
  }
  if (!env.includes("BETTER_AUTH_SECRET")) {
    env += `\n# Better Auth — generate a secret: openssl rand -base64 32
BETTER_AUTH_SECRET=change-me
BETTER_AUTH_URL=http://localhost:5173
`;
    await fse.writeFile(envPath, env.trim() + "\n");
  }

  log.step("Configured Better Auth (Convex-first, no drizzle)");
}
