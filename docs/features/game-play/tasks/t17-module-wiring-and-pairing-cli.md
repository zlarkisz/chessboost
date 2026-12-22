---
id: T17
title: "Bind game.module, re-arm timers on boot and add the temporary create-pairing CLI"
layer: "wiring"
deps: ["T10", "T11", "T15", "T16"]
acs: ["AC-06", "AC-29b"]
files_hint: ["apps/server/src/game/game.module.ts", "apps/server/src/app.module.ts", "apps/server/src/game/application/publish-dev-pairing.ts", "apps/server/src/game/presentation/create-pairing.cli.ts", "apps/server/package.json"]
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
- `game/presentation` gets a dev-only `create-pairing` CLI. It calls the `PublishDevPairing` use case in `game/application`, which publishes `MatchCreated` through the `EventPublisher` port (T9), so the T11 handler creates the game by the real event path:
  - in production (NAS) runs only inside the server container; in dev and e2e it runs on the host as a server package script: `pnpm --filter @chessboost/server create-pairing <white> <black>`;
  - reads nicknames from the allowlist mapping;
  - exposes no HTTP or WebSocket endpoint.

**Files:** `apps/server/src/game/game.module.ts`, `apps/server/src/app.module.ts`, `apps/server/src/game/application/publish-dev-pairing.ts`, `apps/server/src/game/presentation/create-pairing.cli.ts`, `apps/server/package.json`

## Definition of Done

- [ ] `make arch` is green: the CLI goes presentation → application → `EventPublisher` port, no `shared/` import from presentation.
- [ ] The server boots against the local PostgreSQL and logs how many games it re-armed.
- [ ] `create-pairing` creates a game that both players can `game:join`.
- [ ] A boot test with an overdue game ends it exactly once.
- [ ] `make lint` and `make typecheck` are green.

## Notes

- The CLI is removed when the match feature ships ([sad §11](../sad.md)). `MatchCreated` belongs to match; game publishes it only through this temporary CLI. Where the `EventPublisher` port lives once two contexts publish is decided then, not now.
