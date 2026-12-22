---
id: T23
title: "Run end-to-end scripted games through two browser sessions against the real server and database"
layer: "tests"
deps: ["T17", "T20", "T21", "T22"]
acs: ["AC-01", "AC-08", "AC-17", "AC-22", "AC-27", "AC-27b", "AC-28", "AC-29", "AC-29b", "AC-31", "AC-32"]
files_hint: ["apps/web/e2e/", "apps/server/test/e2e/", "apps/web/playwright.config.ts", "apps/web/package.json", "Makefile", "pnpm-lock.yaml"]
owner: "Gleb Bufin"
estimate: "L"
status: "todo"
---

# T23 — Run end-to-end scripted games through two browser sessions against the real server and database

## Why

QG-1 and QG-3 need cross-component checks ([sad §10](../sad.md)), along with the scripted games behind [PRD §7](../PRD.md).

**ACs:** AC-01, AC-08, AC-17, AC-22, AC-27, AC-27b, AC-28, AC-29, AC-29b, AC-31, AC-32 ([PRD §5](../PRD.md)) · **Blocked by:** T17, T20, T21, T22 · **Estimate:** L

## What

- Runner: Playwright. Install in `apps/web`: `pnpm add -D @playwright/test` and the PostgreSQL driver T7 installs (for the database assertions); then `pnpm exec playwright install chromium` — a browser download, run by a person (the sandbox has no network).
- Two isolated browser contexts = two players, each context sets its own `dev_player_id` cookie (T13 adapter), against the real server and PostgreSQL.
- Harness: the suite starts the server and web itself (not `make dev`), so the restart scenario can stop and start the server mid-game. Pairs come from the T17 CLI script (`pnpm --filter @chessboost/server create-pairing <white> <black>`).
- `make e2e`: starts Postgres, recreates `chessboost_e2e` (drop, create, migrate) — a fresh database per run, as test-plan requires — then runs Playwright.
- Scenarios:
  - a full game to mate;
  - both sessions closed until the deadline, then check in the database that game-end time minus the deadline is ≤ 1 s;
  - a server restart mid-game;
  - a drop right after a half-move, then reconnect;
  - two tabs of one player;
  - a rematch accepted, both sessions land on one new game with swapped colours;
  - a game nobody started is aborted after the 20 s window, only New game offered.

**Files:** `apps/web/e2e/`, `apps/server/test/e2e/`, `apps/web/playwright.config.ts`, `apps/web/package.json`, `Makefile`, `pnpm-lock.yaml`

## Definition of Done

- [ ] `make e2e` is green: it recreates `chessboost_e2e`, starts the server and web itself and runs every scenario.
- [ ] Each listed AC has one named scenario.
- [ ] The timeout scenario asserts a lateness of ≤ 1 s.
- [ ] `make lint` and `make typecheck` are green.

## Notes

- Latency emulation (150 ms RTT) belongs to the scripted games, not to this suite ([sad §10](../sad.md)).
- Real time: the 3+2 timeout scenario alone takes ≈ 3 min, so the suite runs for minutes. It stays out of `make test`: Jest ignores `apps/server/test/e2e/` (T8) and Vitest excludes `e2e/**` (T18).
- Runs outside the Claude sandbox only (browser binary, `.env`, local ports). In an agent loop the agent proves `make lint` / `make typecheck` and that the suite compiles; a person runs `make e2e`. Put that split into the `/goal` or Ralph condition.
