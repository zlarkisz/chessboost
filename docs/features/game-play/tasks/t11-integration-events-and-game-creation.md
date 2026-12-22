---
id: T11
title: "Publish integration events after commit and create games from MatchCreated"
layer: "app"
deps: ["T9", "T10"]
acs: ["AC-06", "AC-21", "AC-22b", "AC-25b", "AC-32", "AC-34"]
files_hint: ["apps/server/src/shared/events/", "apps/server/src/game/application/create-game-from-pairing.ts", "apps/server/src/game/infrastructure/in-process-event-publisher.ts", "apps/server/src/game/domain/ports/id-generator.ts", "apps/server/src/game/infrastructure/uuid-v7-id-generator.ts", "apps/server/package.json", "pnpm-lock.yaml"]
owner: "Gleb Bufin"
estimate: "M"
status: "todo"
---

# T11 — Publish integration events after commit and create games from MatchCreated

## Why

In-process bus, publish after commit, isolated handlers ([ADR-0006](../adr/0006-in-process-event-bus-published-after-commit.md)). Contracts: [events.md](../contracts/events.md) Part 2. Flow: `Create a game from a pairing`.

**ACs:** AC-06, AC-21, AC-22b, AC-25b, AC-32, AC-34 ([PRD §5](../PRD.md)) · **Blocked by:** T9, T10 · **Estimate:** M

## What

- `shared/events`: add `MatchCreated`, `GameStarted`, `GameNotStarted` (the camelCase `{type, version, occurredAt, data}` envelope, `MoveMade` and `GameEnded` come from T9).
- The in-process adapter for the `EventPublisher` port from T9 (port in `application`, see the [sad §5](../sad.md) override note). Handler errors are logged and never propagate.
- `MatchCreated` handler → `CreateGameFromPairing`, in one transaction:
  - insert the game and `player_active_games`;
  - close the open rematch offers of both players (AC-25b);
  - after commit, arm the abort timer (the window starts at creation, AC-32) and publish `GameStarted`.
- `IdGenerator` port (abstract class in `domain/ports`) and `UuidV7IdGenerator` in `infrastructure` on the `uuid` package (`pnpm add uuid` in `apps/server`): new game ids are UUID v7, generated before the insert ([repo ADR 0003](../../../adr/0003-uuid-v7-for-entity-ids.md)). T16 reuses it for the rematch game.
- `PlayerHasActiveGame` → `GameNotStarted { matchId, reason }`. `DuplicateMatch` (the same `MatchCreated` delivered twice) → ignored, no event (events.md, idempotency). Both outcomes come typed from the T8 repository.
- End to end with the real adapter: `MoveMade` and `GameEnded` that T9 hands to the port reach consumers; `GameEnded` once, never for an abort (AC-34). The abort timer comes from T10.

**Files:** `apps/server/src/shared/events/`, `apps/server/src/game/application/create-game-from-pairing.ts`, `apps/server/src/game/infrastructure/in-process-event-publisher.ts`, `apps/server/src/game/domain/ports/id-generator.ts`, `apps/server/src/game/infrastructure/uuid-v7-id-generator.ts`, `apps/server/package.json`, `pnpm-lock.yaml`

## Definition of Done

- [ ] Tests pass for:
  - `MatchCreated` creates one game with the right players and time control, and `GameStarted` follows the commit;
  - a player with an active game gets `GameNotStarted` and no game is created;
  - the same `MatchCreated` twice creates one game and publishes nothing for the second;
  - a throwing consumer does not fail the action;
  - an aborted game publishes no `GameEnded`;
  - `GameEnded` is published once;
  - `UuidV7IdGenerator` returns a valid UUID v7 (version nibble 7, RFC 9562 variant) and each id is greater than the previous one.
- [ ] `make arch` is green: no cross-context imports.
- [ ] `make lint` and `make typecheck` are green.

## Notes

- Open question ([sad §11](../sad.md)): a storage failure while handling `MatchCreated` has no owner yet. Log it here; do not invent a retry.
