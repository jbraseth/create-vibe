import path from "node:path";
import fse from "fs-extra";
import { patchJson } from "../utils/fs.js";
import * as log from "../utils/log.js";
import type { ProjectConfig } from "../types.js";

/**
 * shadcn-svelte init hangs on interactive prompts when stdin is closed.
 * We replicate what it does manually: write components.json config,
 * add deps, and create the cn() utility. Users can then run
 * `npx shadcn-svelte add button input form card` after scaffold.
 */
export async function setupShadcn(config: ProjectConfig) {
  const { targetDir } = config;

  // Add shadcn-svelte deps to package.json
  await patchJson(path.join(targetDir, "package.json"), (pkg) => {
    const deps = (pkg.dependencies as Record<string, string>) ?? {};
    deps["bits-ui"] = "^2.2.0";
    deps["clsx"] = "^2.1.1";
    deps["tailwind-merge"] = "^3.0.0";
    deps["tailwind-variants"] = "^1.0.0";
    deps["lucide-svelte"] = "^0.474.0";
    const devDeps = (pkg.devDependencies as Record<string, string>) ?? {};
    devDeps["shadcn-svelte"] = "^1.0.0-next.0";
    return { ...pkg, dependencies: deps, devDependencies: devDeps };
  });

  // Write shadcn config (components.json)
  const shadcnConfig = {
    $schema: "https://next.shadcn-svelte.com/schema.json",
    style: "default",
    tailwind: {
      config: "tailwind.config.ts",
      css: "src/routes/layout.css",
      baseColor: "zinc",
    },
    aliases: {
      components: "$lib/components",
      utils: "$lib/utils",
      ui: "$lib/components/ui",
      hooks: "$lib/hooks",
      lib: "$lib",
    },
    typescript: true,
  };
  await fse.writeJson(path.join(targetDir, "components.json"), shadcnConfig, { spaces: 2 });

  // Create utils.ts for cn() helper
  await fse.ensureDir(path.join(targetDir, "src", "lib", "utils"));
  await fse.writeFile(
    path.join(targetDir, "src", "lib", "utils", "index.ts"),
    `import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
`
  );

  log.step("Configured shadcn-svelte (run 'npx shadcn-svelte add' to add components)");
}
