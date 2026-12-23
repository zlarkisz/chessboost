---
id: T24
title: "Add ESLint and a repo-wide make lint, and make typecheck cover server, contracts and web"
layer: "wiring"
deps: ["T2"]
acs: []
files_hint: ["Makefile", "pnpm-lock.yaml", "apps/server/package.json", "apps/server/eslint.config.mjs", "apps/server/tsconfig.eslint.json", "apps/web/package.json", "apps/web/eslint.config.mjs", "apps/web/nuxt.config.ts", "packages/contracts/package.json", "packages/contracts/eslint.config.mjs"]
owner: "Gleb Bufin"
estimate: "S"
status: "todo"
---

# T24 — Add ESLint and a repo-wide make lint, and make typecheck cover server, contracts and web

## Why

Every task's DoD asked for "lint + typecheck clean", but the repo had no linter and `make typecheck` covered the server only, so an agent could not prove that item ([task readiness audit](../_audit/task-readiness-2026-12-20.md), 21 findings). Code here is written by agents in autonomous loops; each machine check is one more gate a prose claim cannot pass.

**ACs:** none (enabling task) · **Blocked by:** T2 · **Estimate:** S

## What

- Server and `packages/contracts`: `eslint.config.mjs` with `@eslint/js` and `typescript-eslint`, type-aware, pointed at a separate `apps/server/tsconfig.eslint.json` (`noEmit`; includes `src`, `test` and the config files; `types: ["node", "jest"]`) so tests and configs are linted too — the build `tsconfig.json` stays `src`-only, `recommendedTypeChecked`, and `@typescript-eslint/no-floating-promises: "error"` set explicitly. Install: `pnpm add -D eslint @eslint/js typescript-eslint` in both packages.
- Web: the `@nuxt/eslint` module in `nuxt.config.ts` and `eslint.config.mjs` built with `withNuxt()`. Run `nuxi prepare` before the first lint — it generates `.nuxt/eslint.config.mjs`. Install: `pnpm add -D eslint @nuxt/eslint` in `apps/web`.
- A `lint` script in each of the three packages; `make lint` runs `pnpm -r lint`.
- `make typecheck` covers the server, `@chessboost/contracts` and web (`nuxi typecheck`).
- `make test-unit` runs `pnpm -r test:unit` — unit tests only, no Docker, no `.env`, safe inside the Claude sandbox. Add a server `test:unit` script (Jest; today every test is a unit test). Later tasks add their own `test:unit` scripts (T18 for web) and T8 narrows the server one.
- Fix what the linter finds in the T1/T2 code. Do not disable rules to make it pass.

**Files:** `Makefile`, `pnpm-lock.yaml`, `apps/server/package.json`, `apps/server/eslint.config.mjs`, `apps/server/tsconfig.eslint.json`, `apps/web/package.json`, `apps/web/eslint.config.mjs`, `apps/web/nuxt.config.ts`, `packages/contracts/package.json`, `packages/contracts/eslint.config.mjs`

## Definition of Done

- [ ] `make lint` is green on the current code, including `apps/server/test/` and the config files.
- [ ] Mutation check: an un-awaited async call in `apps/server/src` makes `make lint` fail; remove it afterwards.
- [ ] `make typecheck` is green and covers all three packages: a type error in web makes it fail.
- [ ] `make arch` is green.
- [ ] `make test-unit` is green with Docker stopped.

## Notes

- Package names are listed on purpose, so an agent does not stop on an unnamed install (lesson from T1/T2). In the sandbox the installs are run by a person, or allowed explicitly in the `/goal` condition.
- Every later task's DoD says "`make lint` and `make typecheck` are green"; T24 must land first.
