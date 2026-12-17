---
id: T1
title: "Bootstrap the NestJS server with Jest so make test, make arch and make typecheck pass"
layer: "wiring"
deps: []
acs: []
files_hint: ["apps/server/package.json", "apps/server/src/main.ts", "apps/server/src/app.module.ts", "apps/server/jest.config.ts", "apps/server/tsconfig.json", "apps/server/test/"]
owner: "Gleb Bufin"
estimate: "M"
status: "done"
---

# T1 — Bootstrap the NestJS server with Jest so make test, make arch and make typecheck pass

## Why

The backend is an empty skeleton (`main.ts` is empty, there is no Jest config, and `@nestjs/cli` is not declared). [sad §11](../sad.md) names this as the first task, and [architecture-map](../../../architecture-map.md) §Constraints lists the same gap.

**ACs:** none (enabling task) · **Blocked by:** — · **Estimate:** M

## What

- Add the dev dependencies the existing scripts already call: `@nestjs/cli`, `@nestjs/testing`, `jest`, `ts-jest`, `@types/jest`, plus `ts-node` (Jest needs it to read `jest.config.ts`) and `@types/node` (`main.ts` reads `process.env`). Check that the pins `pnpm@12.16.1` / TypeScript ^6.0 install.
- Add the HTTP platform `@nestjs/platform-node` as a runtime dependency — without a platform `NestFactory.create` exits with `No driver (HTTP)` ([repo ADR 0004](../../../adr/0004-nestjs-node-adapter-for-http.md)).
- `jest.config.ts` (ts-jest, roots `src` + `test`).
- `main.ts`: `NestFactory.create(AppModule, new NodeAdapter())`, listen on the port from env (variable name in `.env.example`).
- One smoke test: `AppModule` compiles in a `Test.createTestingModule`.
- No feature code.

**Files:** `apps/server/package.json`, `apps/server/src/main.ts`, `apps/server/src/app.module.ts`, `apps/server/jest.config.ts`, `apps/server/tsconfig.json`, `apps/server/test/`

## Definition of Done

- [x] `make test` is green with at least one test.
- [x] `make arch` and `make typecheck` are green.
- [x] `pnpm --filter @chessboost/server dev` starts and logs that it is listening.
- [ ] lint + typecheck clean — typecheck clean; the repo has no lint target yet.

## Notes

- Read only `.env.example` for variable names. Never read or edit `.env` (CLAUDE.md security).
- Every later server task builds on this one.
- The first smoke test only compiled the module graph, so it missed the absent HTTP platform; only the manual `pnpm dev` check caught it. `test/app.bootstrap.spec.ts` now builds the app through the same `createApp()` as `main.ts` and calls `app.init()`, so `make test` fails without a platform.
