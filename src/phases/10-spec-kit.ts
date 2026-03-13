import path from "node:path";
import fse from "fs-extra";
import { ensureDir } from "../utils/fs.js";
import * as log from "../utils/log.js";
import type { ProjectConfig } from "../types.js";

export async function setupSpecKit(config: ProjectConfig) {
  const { targetDir, name } = config;

  // Create .github/SPEC directory
  const specDir = path.join(targetDir, ".github", "SPEC");
  await ensureDir(specDir);

  await fse.writeFile(
    path.join(specDir, "README.md"),
    `# ${name} — Spec Kit

Specifications live here. Each feature gets a markdown spec before implementation.

## Format

\`\`\`
SPEC-001-feature-name.md
\`\`\`

## Template

\`\`\`markdown
# SPEC-XXX: Feature Name

## Problem
What problem does this solve?

## Solution
How will we solve it?

## Acceptance Criteria
- [ ] Criterion 1
- [ ] Criterion 2

## Dependencies
- List any dependencies

## Notes
Any additional context.
\`\`\`
`
  );

  // Create issue template
  const issueDir = path.join(targetDir, ".github", "ISSUE_TEMPLATE");
  await ensureDir(issueDir);

  await fse.writeFile(
    path.join(issueDir, "feature.yml"),
    `name: Feature Request
description: Propose a new feature
labels: ["enhancement"]
body:
  - type: textarea
    id: problem
    attributes:
      label: Problem
      description: What problem does this solve?
    validations:
      required: true
  - type: textarea
    id: solution
    attributes:
      label: Proposed Solution
      description: How should we solve it?
    validations:
      required: true
  - type: textarea
    id: acceptance
    attributes:
      label: Acceptance Criteria
      description: How do we know this is done?
    validations:
      required: true
`
  );

  await fse.writeFile(
    path.join(issueDir, "bug.yml"),
    `name: Bug Report
description: Report a bug
labels: ["bug"]
body:
  - type: textarea
    id: description
    attributes:
      label: Description
      description: What happened?
    validations:
      required: true
  - type: textarea
    id: reproduction
    attributes:
      label: Steps to Reproduce
      description: How can we reproduce this?
    validations:
      required: true
  - type: textarea
    id: expected
    attributes:
      label: Expected Behavior
      description: What should have happened?
    validations:
      required: true
`
  );

  // Create PR template
  await fse.writeFile(
    path.join(targetDir, ".github", "pull_request_template.md"),
    `## Summary

<!-- Brief description of changes -->

## Spec Reference

<!-- Link to SPEC-XXX if applicable -->

## Test Plan

- [ ] Unit tests pass
- [ ] E2E tests pass (if applicable)
- [ ] Storybook stories updated (if UI change)

## Checklist

- [ ] Code follows architecture rules (see CLAUDE.md)
- [ ] No files over 500 lines
- [ ] Svelte 5 runes only (no stores, no \`$:\`)
`
  );

  log.step("Created GitHub Spec Kit structure");
}
