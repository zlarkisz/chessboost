---
id: T8
title: "Implement DrizzleGameRepository with one transaction per action, a version check and the command ledger"
layer: "infra"
deps: ["T6", "T7"]
acs: ["AC-21", "AC-22b", "AC-25b", "AC-27b", "AC-29", "AC-29b"]
files_hint: ["apps/server/src/game/domain/ports/game-repository.ts", "apps/server/src/game/infrastructure/drizzle-game-repository.ts", "Makefile", "apps/server/package.json", ".env.example", "apps/server/jest.config.ts"]
owner: "Gleb Bufin"
estimate: "L"
status: "todo"
---

# T8 — Implement DrizzleGameRepository with one transaction per action, a version check and the command ledger

## Why

PostgreSQL is the source of truth, and each accepted action is one transaction ([ADR-0003](../adr/0003-persist-each-action-before-broadcast-with-per-game-queue.md)). Tables: [data-model.md](../data-model.md).

**ACs:** AC-21, AC-22b, AC-25b, AC-27b, AC-29, AC-29b ([PRD §5](../PRD.md)) · **Blocked by:** T6, T7 · **Estimate:** L

## What

- `GameRepository` port. T8 owns its whole surface: T9, T11 and T16 use these operations and do not edit the port or the adapter.
- Load a game by id, with the last half-move, the repetition keys of its half-moves (`half_moves.repetition_key`, for threefold repetition — AC-18, ADR-0003 (b)) and the open rematch offer.
- `findCommandOutcome(gameId, commandId)`: the stored outcome of an already accepted command, looked up **before** the domain runs (T9 idempotency, AC-29).
- Save in one transaction:
  - update `games` where `version` matches (0 rows → conflict);
  - insert into `half_moves`;
  - insert into `game_commands` (a duplicate `commandId` → returns the original outcome).
- Create a game: insert `games` + `player_active_games`. Two typed outcomes: a `player_active_games` PK violation → `PlayerHasActiveGame`; a `games.match_id` unique violation → `DuplicateMatch` (T11 ignores it, no event).
- Close the open rematch offers of given players inside the same transaction (AC-25b).
- Delete the `player_active_games` rows on end or abort.
- `rematch_offers`: insert, close, find open.
- `findRematchGameId(previousGameId)` for the snapshot's `rematchGameId`.
- `acceptRematch(...)` in one transaction: record the accept command on the ended game, close the offer, insert the new game (`previous_game_id`, swapped colours) and its `player_active_games` rows; the same two typed outcomes as create.
- `listActive()` for boot.
- Test database: `TEST_DATABASE_URL` in `.env.example` (name only) pointing to a separate `chessboost_test` database in the same Postgres container. `make test` first starts Postgres (`docker compose up -d --wait postgres`), creates `chessboost_test` if it does not exist and applies the migrations to it — idempotent, safe to run twice. The server test scripts load variables with Node's `--env-file-if-exists=../../.env` (no `dotenv`). Each integration test truncates the game-play tables first; the dev database is never touched.
- Test split (Jest projects in `jest.config.ts`): unit tests are `*.spec.ts` and never touch a database; integration tests are `*.int-spec.ts`; `test/e2e/` is ignored by Jest (T23 runs it). Scripts `test:unit` and `test:int`; `test` runs both.
- `make test-unit` (created by T24) keeps running unit tests only: narrow the server `test:unit` to `*.spec.ts`. `make test`: prepares `chessboost_test`, then unit + integration.

**Files:** `apps/server/src/game/domain/ports/game-repository.ts`, `apps/server/src/game/infrastructure/drizzle-game-repository.ts`, `Makefile`, `apps/server/package.json`, `.env.example`, `apps/server/jest.config.ts`

## Definition of Done

- [ ] `make test` prepares `chessboost_test` (create if missing + migrate) and is idempotent: running it twice in a row is green both times.
- [ ] `make test-unit` is green with Docker stopped and no `.env`, and runs no `*.int-spec.ts` and nothing under `test/e2e/`.
- [ ] Integration tests on the real PostgreSQL (the `chessboost_test` database) pass for:
  - a full round-trip of every column;
  - a version conflict is detected;
  - a duplicate `commandId` is detected, and `findCommandOutcome` returns the original outcome;
  - a reloaded game returns the repetition keys of all its half-moves in order;
  - a duplicate `matchId` gives `DuplicateMatch`, a busy player gives `PlayerHasActiveGame`;
  - `acceptRematch` is all-or-nothing (a busy player leaves the offer open and no new game), and `findRematchGameId` finds the new game;
  - a second active game for a player gives the typed error;
  - ending a game frees both players;
  - only one open rematch offer per game.
- [ ] `make lint` and `make typecheck` are green.

## Notes

- The test database comes from `TEST_DATABASE_URL`, named in `.env.example`. Never read `.env`.
- The Claude sandbox cannot read `.env` by design (`sandbox.filesystem.denyRead`), so the integration tests cannot connect from inside it. Rule for every later `/goal` or Ralph condition: the agent proves `make test-unit`, `make lint` and `make typecheck`; a person runs `make test` (integration) and `make e2e` outside the sandbox. Do not loop on a connection error.
