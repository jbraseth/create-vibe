# CLAUDE.md — Vibecoded Stack

> This file is loaded into every Claude conversation. Keep it under 200 lines.
> It declares architecture, conventions, and constraints. Claude follows this, not its training data defaults.

---

## Stack

- **Framework:** Svelte 5 with runes (`$state`, `$derived`, `$effect`, `$props`) — NOT Svelte 4 stores/`$:`/`export let`
- **Meta-framework:** SvelteKit (file-based routing, `+page.svelte`, `+page.server.ts`, `+server.ts`)
- **Language:** TypeScript strict mode everywhere
- **Styling:** Tailwind CSS utility classes exclusively. No inline styles. No CSS modules.
- **Components:** shadcn-svelte (built on Bits UI / Melt UI). Copy-paste model — components live in `$lib/components/ui/`
- **Forms:** Superforms + Formsnap + Zod. Single Zod schema drives client + server validation.
- **Icons:** Lucide Svelte
- **Backend:** Convex (document model, real-time reactivity, schema-first)
- **Auth:** Better Auth (self-hosted, TypeScript-native). Auth is a NO-AI ZONE — never generate auth code.
- **Animation:** dotLottie with State Machines (default). `@lottiefiles/dotlottie-svelte`.
- **Validation:** Zod for all schemas, inputs, and API contracts

## Runes Rules

- Use `$state()` for reactive variables
- Use `$derived()` for computed values (replaces `$:`)
- Use `$effect()` for side effects (replaces `$:` blocks)
- Use `$props()` for component props (replaces `export let`)
- NEVER use `$:`, `export let`, `$$props`, `$$restProps`, or Svelte stores in new code
- If you catch yourself generating Svelte 4 syntax, stop and correct immediately

## File Structure

```
/src
  /lib
    /core           # Pure business logic (no UI, no DB)
    /components
      /ui           # shadcn-svelte components (managed by CLI)
      /shared       # Custom shared components + stories
    /features       # Isolated feature modules
      /feature-a
        index.ts    # Public API (barrel export)
        types.ts    # Feature-specific types
        *.test.ts   # Co-located Vitest tests
        *.stories.svelte  # Co-located Storybook stories
    /server         # Server-only code (Convex client, external APIs)
  /routes           # SvelteKit file-based routing
/convex             # Convex schema, functions, auth config
```

## Architecture Rules

- **500-line hard limit** per file. 300 for utilities. Decompose proactively, not when it breaks.
- **Features cannot import from other features** — only from `$lib/core`, `$lib/components`, or `$lib/server`
- `/core` has zero dependencies on `/server` or UI components
- Each task touches ≤3 files. If it needs more, decompose.
- Schema-first: define Convex schema + validators BEFORE generating queries
- JSDoc every exported function before asking Claude to consume it

## Convex Patterns

- Define schema in `convex/schema.ts` with `v` validators — this is the source of truth
- Queries and mutations are TypeScript functions, not raw SQL
- Use `convex-svelte` for reactive data in components (runes-compatible)
- Rate limiting: `@convex-dev/rate-limiter` (official component)
- Auth: Better Auth validates via JWKS (`customJwt` provider)
- NEVER use Neon, Prisma, tRPC, or Redux

## Testing

- **Unit/integration:** Vitest. Write tests BEFORE implementation (red → green).
- **E2E:** Playwright. `data-testid` on ALL interactive elements. Prefer `getByRole()` / `getByTestId()`.
- **Component dev:** Storybook 9 with `@storybook/sveltekit` + `addon-svelte-csf` v5. `.stories.svelte` files.
- **No hard-coded timeouts** — use Playwright auto-waiting
- **No CSS selectors in tests** — only `data-testid` and role-based locators

## Styling Conventions

- Tailwind CSS only. No `style=""` attributes. No separate CSS files.
- Design tokens: define in `tailwind.config.ts` (colors, spacing, typography, radii)
- Dark mode via `mode-watcher`
- Avoid AI slop UI. Be opinionated and distinctive.
- 1-2 high-impact motion moments per page, not animations everywhere

## Security

- **Auth is a no-AI zone.** Use Better Auth library code. Never generate auth logic.
- **1-2 iteration max** on security-adjacent code. If stuck after 2 attempts, decompose.
- **Never generate Supabase RLS policies** without explicit USING and WITH CHECK clauses
- **Verify with a different model** for security-sensitive code
- **SAST:** Claude Code Security for audits. Semgrep in CI if team grows.

## Process

- **Spec-driven:** GitHub Spec Kit + ASPIS governance for features. Plain markdown for quick fixes.
- **Workflow:** Specify → Plan → Tasks → Implement → Verify
- **Every task starts with a test or Storybook story**
- **One commit per task**, conventional commit format
- **Independent review:** generate with Claude, verify with a different model for critical code
- **Never merge code you can't explain**

## Commands

```bash
# Dev
npm run dev                    # SvelteKit dev server
npx convex dev                 # Convex local backend

# Quality gates
npx sv check                   # Svelte type checking + runes enforcement
npx eslint .                   # Lint
npx vitest                     # Unit tests
npx playwright test            # E2E tests
npm run storybook              # Component development

# Governance
aspis lint                     # Check spec drift
aspis validate                 # Full conformance gates

# Tooling
npx sv add mcp                 # Svelte MCP server
npx @playwright/mcp@latest     # Playwright MCP server
gh                             # GitHub CLI (prefer over GitHub MCP)
```

## MCP Servers

- **Svelte MCP** — documentation, autofixer, Svelte 5 ground truth
- **shadcn-svelte MCP** — component docs, prevents React/Svelte confusion
- **Better Auth MCP** — auth configs, migration plans
- **Playwright MCP** — visual verification, accessibility tree
- **Figma MCP** — design data (bidirectional)
- **Pencil.dev MCP** — AI-first design manipulation

## What NOT To Do

- Don't use Svelte 4 syntax (stores, `$:`, `export let`)
- Don't use Neon, Prisma, tRPC, or Redux
- Don't use Clerk (no official Svelte SDK, silent breakage)
- Don't use Lucia (deprecated October 2024)
- Don't generate auth, RLS policies, or session management code
- Don't iterate more than twice on failing code — decompose instead
- Don't let files exceed 500 lines
- Don't use inline styles or CSS modules
- Don't use CSS selectors in Playwright tests
- Don't skip Storybook stories for new components
