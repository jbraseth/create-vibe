import path from "node:path";
import fse from "fs-extra";
import { ensureDir, patchJson } from "../utils/fs.js";
import * as log from "../utils/log.js";
import type { ProjectConfig } from "../types.js";

export async function setupAspis(config: ProjectConfig) {
  const { targetDir, name } = config;

  // Create Design Docs scaffold
  const designDocsDir = path.join(targetDir, "Design Docs");
  await ensureDir(designDocsDir);

  // Create index file
  await fse.writeFile(
    path.join(designDocsDir, "00.0 - Governance: Index.md"),
    `# ${name} — Design Docs Index

> ASPIS governance scaffold. Run \`npm run aspis:init\` to bootstrap.

## Documents

- 00.0 — This index
- 00.1 — Executive Summary (TODO)
- 01.0 — Workflow (TODO)

## Registries

- decision-registry.yaml
- traceability-matrix.yaml
`
  );

  // Create empty registries
  await fse.writeFile(
    path.join(designDocsDir, "decision-registry.yaml"),
    `# Decision Registry — ${name}
# Track architectural decisions here.
decisions: []\n`
  );

  await fse.writeFile(
    path.join(designDocsDir, "traceability-matrix.yaml"),
    `# Traceability Matrix — ${name}
# Map requirements to implementation artifacts.
requirements: []\n`
  );

  // Add npm scripts for ASPIS
  await patchJson(path.join(targetDir, "package.json"), (pkg) => {
    const scripts = (pkg.scripts as Record<string, string>) ?? {};
    scripts["aspis:init"] = "python3 ~/vendor/ASPIS/Tools/aspis.py init --target-dir . --project-name " + name;
    scripts["aspis:lint"] = "python3 ~/vendor/ASPIS/Tools/aspis.py lint --design-docs-dir 'Design Docs'";
    return { ...pkg, scripts };
  });

  log.step("Created ASPIS governance scaffold");
}
