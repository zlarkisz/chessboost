---
id: T17
title: "Bind game.module, re-arm timers on boot and add the temporary create-pairing CLI"
layer: "wiring"
deps: ["T10", "T11", "T15", "T16"]
acs: ["AC-06", "AC-29b"]
files_hint: ["apps/server/src/game/game.module.ts", "apps/server/src/app.module.ts", "apps/server/src/game/presentation/create-pairing.cli.ts", "apps/server/package.json"]
owner: "Gleb Bufin"
estimate: "M"
status: "todo"
---

# T17 — Bind game.module, re-arm timers on boot and add the temporary create-pairing CLI

## Why

The composition root binds the ports ([ARCHITECTURE.md](../../../../ARCHITECTURE.md)). The temporary pairing CLI lives in game until the match feature ships ([sad §5](../sad.md), [sad §11](../sad.md)).

**ACs:** AC-06, AC-29b ([PRD §5](../PRD.md)) · **Blocked by:** T10, T11, T15, T16 · **Estimate:** M

## What

- `game.module.ts` binds every port to its implementation.
- `OnApplicationBootstrap` → `TimerService.rearmAll()`.
- `game/presentation` gets a dev-only `create-pairing` CLI. It is a separate short-lived process: it boots a Nest application context (modules only — no HTTP, no WebSocket) and calls `CreateGameFromPairing` (T11) directly, so the game is written to PostgreSQL. It does not publish `MatchCreated` — the bus is in-process, an event would stay inside the CLI process. The running server picks the game up from the database: every action loads it, and the T10 sweep arms its timer.
  - arguments: `create-pairing <whitePlayerId> <whiteNick> <blackPlayerId> <blackNick> [--tc 3+2]`; prints the new `gameId`. The player ids are the ones the T13 dev identity presents, so the browser sessions can join;
  - in production (NAS) runs only inside the server container; in dev and e2e it runs on the host as a server package script: `pnpm --filter @chessboost/server create-pairing …`;
  - exposes no HTTP or WebSocket endpoint.

**Files:** `apps/server/src/game/game.module.ts`, `apps/server/src/app.module.ts`, `apps/server/src/game/presentation/create-pairing.cli.ts`, `apps/server/package.json`

## Definition of Done

- [ ] `make arch` is green: the CLI goes presentation → application (`CreateGameFromPairing`), no `shared/` or `infrastructure/` import from presentation.
- [ ] The server boots against the local PostgreSQL and logs how many games it re-armed.
- [ ] With the server running, `create-pairing` creates a game that both players can `game:join`, and the server arms its abort timer within one sweep (≤ 5 s) without a restart.
- [ ] A boot test with an overdue game ends it exactly once.
- [ ] `make lint` and `make typecheck` are green.

## Notes

- The CLI is removed when the match feature ships ([sad §11](../sad.md)). The `MatchCreated` → `CreateGameFromPairing` path is covered by T11 tests; the CLI bypasses the bus on purpose (separate process).
- Nicknames come from the arguments, not from the Cloudflare Access allowlist — that mapping belongs to the deferred T13-CF.
