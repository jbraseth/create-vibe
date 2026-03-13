import path from "node:path";
import fse from "fs-extra";
import { ensureDir, patchJson } from "../utils/fs.js";
import * as log from "../utils/log.js";
import type { ProjectConfig } from "../types.js";

const DIRS = [
  "src/lib/core",
  "src/lib/components/shared",
  "src/lib/features",
  "src/lib/server",
];

const BOUNDARIES_IMPORT = `import boundaries from "eslint-plugin-boundaries";\n`;

const BOUNDARIES_CONFIG = `,
	// Architecture boundary rules (create-vibe)
	// $lib/core → no imports from features or server
	// $lib/features/* → no cross-feature imports, no server imports
	// $lib/server → no imports from features
	{
		plugins: { boundaries },
		settings: {
			"boundaries/elements": [
				{ type: "core", pattern: "src/lib/core", mode: "folder" },
				{ type: "feature", pattern: "src/lib/features/*", capture: ["featureName"], mode: "folder" },
				{ type: "server", pattern: "src/lib/server", mode: "folder" },
				{ type: "shared", pattern: "src/lib/components/shared", mode: "folder" },
			],
			"boundaries/ignore": ["**/*.test.*", "**/*.spec.*", "**/*.stories.*"],
			"import/resolver": { typescript: true },
		},
		rules: {
			"boundaries/element-types": [2, {
				default: "allow",
				rules: [
					{ from: "core", disallow: ["feature", "server"] },
					{ from: "feature", disallow: [["feature", { featureName: "!\${from.featureName}" }], "server"] },
					{ from: "shared", disallow: ["feature", "server"] },
					{ from: "server", disallow: ["feature"] },
				],
			}],
		},
	},`;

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

  // Add boundary enforcement deps
  await patchJson(path.join(config.targetDir, "package.json"), (pkg) => {
    const devDeps = (pkg.devDependencies as Record<string, string>) ?? {};
    devDeps["eslint-plugin-boundaries"] = "^5.0.0";
    devDeps["eslint-import-resolver-typescript"] = "^4.0.0";
    return { ...pkg, devDependencies: devDeps };
  });

  // Inject boundaries plugin into eslint.config.js
  const eslintPath = path.join(config.targetDir, "eslint.config.js");
  if (await fse.pathExists(eslintPath)) {
    let content = await fse.readFile(eslintPath, "utf-8");

    // Add import after the last import statement
    const lastImportIdx = content.lastIndexOf("\nimport ");
    if (lastImportIdx !== -1) {
      const lineEnd = content.indexOf("\n", lastImportIdx + 1);
      content = content.slice(0, lineEnd + 1) + BOUNDARIES_IMPORT + content.slice(lineEnd + 1);
    }

    // Insert boundaries config block before the closing ");' of defineConfig
    const closingIdx = content.lastIndexOf(");");
    if (closingIdx !== -1) {
      content = content.slice(0, closingIdx) + BOUNDARIES_CONFIG + "\n" + content.slice(closingIdx);
    }

    await fse.writeFile(eslintPath, content);
    log.step("Added architecture boundary rules to eslint.config.js");
  }

  // Note: sv create already sets up runes mode via vitePlugin.dynamicCompileOptions
  // and tsconfig.json already has strict: true
  log.step("Architecture setup complete");
}
