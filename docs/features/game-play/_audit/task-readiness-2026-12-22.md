# Task readiness audit — game-play (2026-12-22)

Audited tasks: T3, T4, T5, T6, T7, T8, T9, T10, T11, T12, T13, T14, T15, T16, T17, T18, T19, T20, T21, T22, T23, T24.

69 findings raised: 62 confirmed, 7 rejected, 0 unresolved.

## 1. Summary

Confirmed findings only.

| Task | deps-tools | dod-not-verifiable | architecture | dependency-graph | high | medium | low | Total | Audit |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| T3 | 1 | 1 | 0 | 0 | 0 | 2 | 0 | 2 | ok |
| T4 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | ok |
| T5 | 0 | 0 | 1 | 0 | 0 | 0 | 1 | 1 | ok |
| T6 | 0 | 0 | 1 | 0 | 0 | 1 | 0 | 1 | ok |
| T7 | 2 | 2 | 0 | 0 | 1 | 2 | 1 | 4 | ok |
| T8 | 0 | 2 | 3 | 0 | 2 | 2 | 1 | 5 | ok |
| T9 | 0 | 1 | 2 | 1 | 1 | 2 | 1 | 4 | ok |
| T10 | 0 | 1 | 0 | 1 | 0 | 1 | 1 | 2 | ok |
| T11 | 1 | 1 | 0 | 2 | 1 | 2 | 1 | 4 | ok |
| T12 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | ok |
| T13 | 0 | 2 | 0 | 0 | 0 | 2 | 0 | 2 | ok |
| T14 | 1 | 0 | 0 | 0 | 0 | 1 | 0 | 1 | ok |
| T15 | 0 | 2 | 0 | 0 | 0 | 1 | 1 | 2 | ok |
| T16 | 0 | 0 | 4 | 0 | 1 | 2 | 1 | 4 | ok |
| T17 | 1 | 2 | 1 | 2 | 3 | 3 | 0 | 6 | ok |
| T18 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | ok |
| T19 | 0 | 0 | 1 | 2 | 1 | 2 | 0 | 3 | ok |
| T20 | 1 | 0 | 0 | 1 | 0 | 1 | 1 | 2 | ok |
| T21 | 0 | 1 | 2 | 2 | 2 | 2 | 1 | 5 | ok |
| T22 | 0 | 3 | 2 | 1 | 1 | 5 | 0 | 6 | ok |
| T23 | 2 | 1 | 1 | 2 | 2 | 4 | 0 | 6 | ok |
| T24 | 0 | 1 | 0 | 0 | 0 | 0 | 1 | 1 | ok |
| **All** | **10** | **20** | **18** | **14** | **15** | **35** | **12** | **62** | |

No task audit failed.

No confirmed findings: T12, T18.

## 2. Confirmed findings

### T3

#### T3-F1 · deps-tools · medium

**Claim.** The task names no location for the unit tests. A spec co-located in the only test-capable files_hint directory (apps/server/src/game/domain/clock/) would break `make typecheck`. The server tsconfig includes src and loads only `node` types, and the `jest` types override applies only to the ts-jest transform. Neither T3 nor T24 names a tsconfig change. Put the specs in apps/server/test/ (the existing convention, outside tsc `include`) or name the tsconfig change in the task. Importing `@jest/globals` in domain/ is not a way around it, because it is not a direct dependency and the domain-no-external / domain-no-unresolvable rules would reject it. This was inferred from the config and not executed. The same point was confirmed earlier as T3-F2 in the 2026-12-20 audit and the task still does not address it.

**Evidence (verbatim).**

```text
apps/server/tsconfig.json:12 — ""types": ["node"]"; apps/server/tsconfig.json:14 — ""include": ["src"]"; apps/server/jest.config.ts:9 — "'^.+\\.ts$': ['ts-jest', { tsconfig: { rootDir: '.', types: ['jest'] } }],"; docs/features/game-play/tasks/t03-clock-spike.md:31 — "**Files:** `apps/server/src/game/domain/clock/`, `apps/server/src/game/domain/ports/time-source.ts`" (no test path named); docs/features/game-play/_audit/task-readiness-2026-12-20.md — "#### T3-F2 · deps-tools · medium"
```

**Verifier reasons.**

- `verify:T3` — confirmed: tsconfig.json:12,14 (types node, include src) against t03:31 (no test path, spec DoD plus typecheck DoD) holds, and neither T24 (todo) nor done T1/T2 promises a change (inferred, tsc not run); mitigation: ARCHITECTURE.md:84 already puts server tests in apps/server/test/, so severity is arguably low.

#### T3-F2 · dod-not-verifiable · medium

**Claim.** The `applyHalfMove` bullet says to subtract the elapsed time after every half-move, the first one included. This contradicts AC-33, ADR-0004 and the data model: before a side's own first half-move its main clock does not run, so nothing may be subtracted on that half-move. Only the increment applies to the first half-move. The AC-07 DoD item (3:02 after the first half-move) does not require any elapsed time before that move, so a test with a non-advanced fake clock passes both the right and the wrong implementation. Reword the bullet to subtract elapsed time only after the side's first half-move. Make the AC-07 test advance the fake clock (for example by 5 s) before the first half-move and still expect 3:02.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t03-clock-spike.md:26 — "`applyHalfMove(at)`: subtract the elapsed time and add the increment after every half-move, the first one included."; docs/features/game-play/tasks/t03-clock-spike.md:36 — "3+2 shows 3:02 after the first half-move (AC-07);"; docs/features/game-play/PRD.md:295 — "**Then** its main clock does not run yet; instead both players see the countdown until the game is aborted"; docs/features/game-play/adr/0004-deadline-clock-with-per-game-timer-rearmed-on-boot.md:40 — "Before a side's first half-move the deadline is the abort window (20 s Blitz, 60 s Rapid — AC-32), and the main clock does not run (AC-33)."
```

**Verifier reasons.**

- `verify:T3` — confirmed: t03:26 'subtract the elapsed time ... the first one included' conflicts with PRD.md:295, ADR-0004:40 and data-model.md:103, and the AC-07 item at t03:36 needs no elapsed time; the AC-33 DoD item at t03:38 only partly guards, since it need not exercise applyHalfMove.

### T4

#### T4-F1 · deps-tools · low

**Claim.** chess.js is not installed. The task names it, so the package itself is not an unnamed dependency. However, files_hint and \*\*Files\*\* omit apps/server/package.json and pnpm-lock.yaml, which adding it must change, and the task gives no install command (it should be a runtime dependency in apps/server). Suggested fix: add both files to files_hint and name the command, e.g. `pnpm add --save-exact chess.js` in apps/server, saying who runs it in a sandbox.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t04-chess-rules-port.md:7 — "files_hint: ["apps/server/src/game/domain/ports/chess-rules.ts", "apps/server/src/game/infrastructure/chess-js-rules.ts"]"; t04-chess-rules-port.md:24 — "`ChessJsRules` in `infrastructure`, with chess.js pinned to an exact version."; apps/server/package.json:23-30 — the "dependencies" block ("@chessboost/contracts" ... "rxjs": "^7.8.2") has no chess.js; a grep of pnpm-lock.yaml for "chess.js" finds nothing; docs/features/game-play/tasks/t24-lint-and-repo-typecheck.md:40 — "In the sandbox the installs are run by a person, or allowed explicitly in the `/goal` condition."
```

**Verifier reasons.**

- `verify:T4` — confirmed: chess.js is absent from apps/server/package.json (lines 23-30), pnpm-lock.yaml and node_modules, no dep (T1, T24) promises it, and T4's files_hint and \*\*Files\*\* (lines 7, 27) omit package.json and pnpm-lock.yaml and name no install command, unlike T11/T14 which list both files (low severity).

### T5

#### T5-F1 · architecture · low

**Claim.** The note allowing tests to use ChessJsRules as a "test-only import" does not say where the tests live, and files_hint names no test file. A spec colocated in src/game/domain/ that imports game/infrastructure would fail `make arch`: depcruise scans all of src and has no test exemption. The tests need to be under apps/server/test/.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t05-game-aggregate-core.md:54 — "Tests may use `ChessJsRules` (T4) as the port implementation. That is a test-only import." | apps/server/.dependency-cruiser.cjs:40-41 — "from: { path: '^src/([^/]+)/domain/' }," "to: { path: '^src/', pathNot: '^src/$1/domain/' }," | apps/server/package.json:9 — "\"arch\": \"depcruise src --config .dependency-cruiser.cjs\"" | ARCHITECTURE.md:84 — "`apps/server/test/` — server tests."
```

**Verifier reasons.**

- `verify:T5` — confirmed: t05:54 and files_hint name no test location; `domain-only-own-domain` (.dependency-cruiser.cjs:40-41) has no spec exemption under `depcruise src` and Jest roots include src, so a colocated spec importing ChessJsRules would fail `make arch` (low: ARCHITECTURE.md:84 already points tests to apps/server/test/).

### T6

#### T6-F1 · architecture · medium

**Claim.** The DoD requires unit tests, but neither files_hint nor the Files list says where they go. Tests placed next to the aggregate in game/domain/ would break the gates. A test that imports ChessJsRules from infrastructure/ (which T5 allows as a 'test-only import') matches `domain-only-own-domain`, because its `from` pattern also covers spec files, so `make arch` fails. Judging from tsconfig (include src, types node; not run), Jest globals in a spec under src/ would also fail `make typecheck`. The task should name a path under apps/server/test/ (for example apps/server/test/game/). That is outside both depcruise `src` and the tsconfig include. errors.ts is also absent from files_hint, although What adds the codes game.not_started, game.cancel_not_allowed, game.draw_offer_blocked and game.no_offer.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t06-game-aggregate-offers.md:32 — "**Files:** `apps/server/src/game/domain/game.ts`, `apps/server/src/game/domain/draw-offer.ts`" (no test path) ; docs/features/game-play/tasks/t06-game-aggregate-offers.md:36 — "- [ ] Unit tests for each listed AC, including:" ; apps/server/.dependency-cruiser.cjs:40 — "from: { path: '^src/([^/]+)/domain/' }," ; docs/features/game-play/tasks/t05-game-aggregate-core.md:54 — "- Tests may use `ChessJsRules` (T4) as the port implementation. That is a test-only import." ; apps/server/tsconfig.json:12 — "\"types\": [\"node\"]" ; apps/server/tsconfig.json:14 — "\"include\": [\"src\"]"
```

**Verifier reasons.**

- `verify:T6` — confirmed: Quotes check out: neither T6 nor dep T5 names a test path or promises one; a spec in game/domain/ importing infrastructure/ matches domain-only-own-domain, and Jest globals under src/ fall in the tsc include with types [node] (tsc not run). errors.ts is missing from T6's files_hint, though that is the minor part, since T5's 'Typed errors …' may or may not pre-create the four codes.

### T7

#### T7-F1 · deps-tools · high

**Claim.** Nothing gets DATABASE_URL into drizzle-kit, and T7 does not name a way to do it. `make migrate` runs `drizzle-kit migrate` from apps/server, the Makefile neither includes nor exports the root .env, the script has no --env-file, and no dotenv package is declared for the server. apps/server has no .env of its own, so the DoD item on `make migrate` will not work as written unless the variable is already exported in the shell. Fix: name the mechanism in T7, for example loading ../../.env in drizzle.config.ts or with a Node --env-file-if-exists flag in the db scripts. I did not check whether drizzle-kit auto-loads a .env from its working directory; that would still not reach the root file.

**Evidence (verbatim).**

```text
Makefile:13-14 — "migrate:\n\tpnpm --filter @chessboost/server db:migrate"; apps/server/package.json:8 — "\"db:migrate\": \"drizzle-kit migrate\","; docs/features/game-play/tasks/t07-drizzle-schema-and-generated-migration.md:24 — "Connection module (Drizzle + pool; the `DATABASE_URL` name comes from `.env.example`)." (no loader named; the dependencies block at apps/server/package.json:23 has no dotenv)
```

**Verifier reasons.**

- `verify:T7` — confirmed: Makefile:13-14 and apps/server/package.json:8 load no env file, the manifest has no dotenv and apps/server has no .env; T1 adds no loader, T8 (which depends on T7) adds --env-file-if-exists only to the test script, and T7:24 names only where the variable name comes from.

#### T7-F2 · deps-tools · medium

**Claim.** The PostgreSQL driver is not named, and neither is its types package. No driver, drizzle-orm or drizzle-kit is in the server manifest. If the driver is `pg`, `@types/pg` is also needed for `make typecheck` to pass on connection.ts. T23 relies on "the PostgreSQL driver T7 installs", so the choice should be fixed in T7.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t07-drizzle-schema-and-generated-migration.md:23 — "Install `drizzle-orm`, `drizzle-kit` and the PostgreSQL driver. Add `drizzle.config.ts`."; apps/server/package.json:23 — "\"dependencies\": {" (the block holds only @chessboost/contracts, @nestjs/*, reflect-metadata and rxjs; devDependencies has no @types/pg)
```

**Verifier reasons.**

- `verify:T7` — confirmed: T7:23 says only 'the PostgreSQL driver'; no driver, drizzle package or @types/pg is in the server manifest, neither T1 nor T24 delivers one, and T23:23 relies on the driver T7 installs.

#### T7-F4 · dod-not-verifiable · medium

**Claim.** An agent in the project sandbox cannot prove the `make migrate` DoD item, because reading .env is denied there and the connection string lives in .env. T8 states this split (a person runs the database checks outside the sandbox), but T7 does not, so an autonomous loop on T7 would keep retrying a connection error.

**Evidence (verbatim).**

```text
.claude/settings.json:39-41 — "\"denyRead\": [ \"~/.ssh\", \"./.env\""; docs/features/game-play/tasks/t07-drizzle-schema-and-generated-migration.md:29 — "Run `make migrate` on the local PostgreSQL."; docs/features/game-play/tasks/t08-drizzle-game-repository.md (Notes) — "The Claude sandbox cannot read `.env` by design (`sandbox.filesystem.denyRead`), so the integration tests cannot connect from inside it."
```

**Verifier reasons.**

- `verify:T7` — confirmed: .claude/settings.json:39-41 denies reading ./.env, settings.local.json excludes only `pnpm install` from the sandbox, T8's Notes state the person-runs-it split, and T7 (lines 29 and 37) has no such note.

#### T7-F5 · dod-not-verifiable · low

**Claim.** `make typecheck` does not check the new apps/server/drizzle.config.ts: tsconfig includes only `src`. T24 extends typecheck to more packages, but its file list has no server tsconfig, so a type error in the config would leave "typecheck green". T24's type-aware lint may also reject a root file outside the tsconfig project (not verified, T24 is not implemented).

**Evidence (verbatim).**

```text
apps/server/tsconfig.json:14 — "\"include\": [\"src\"]"; docs/features/game-play/tasks/t07-drizzle-schema-and-generated-migration.md:39 — "- [ ] `make lint` and `make typecheck` are green."; docs/features/game-play/tasks/t07-drizzle-schema-and-generated-migration.md:7 — files_hint includes "apps/server/drizzle.config.ts"
```

**Verifier reasons.**

- `verify:T7` — confirmed: apps/server/tsconfig.json:14 includes only src and typecheck is bare `tsc --noEmit`, so drizzle.config.ts is unchecked; T24 does not list the server tsconfig or promise to cover it (the lint-rejection side remark remains unverified).

### T8

#### T8-F1 · architecture · high

**Claim.** 'What' loads only the last half-move, so the reloaded Game cannot detect threefold repetition (AC-18, built in T5). Each action is load -> domain -> save, and ADR-0003 and data-model require the repetition history to be read back. The GameRepository port must return the game's repetition keys (at least since the last irreversible move). This is a conflict with the ADR and data-model contract, not with a dependency-cruiser rule.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t08-drizzle-game-repository.md:24 — "- Load a game by id, with the last half-move and the open rematch offer."; docs/features/game-play/adr/0003-persist-each-action-before-broadcast-with-per-game-queue.md:19 — "threefold repetition (AC-18) needs the whole history of positions"; docs/features/game-play/data-model.md:145 — "repetition / 50-move history of one game (`WHERE game_id = ? ORDER BY number`) → PK."; docs/features/game-play/tasks/t09-command-pipeline.md:27 — "load → domain → save in one transaction;"
```

**Verifier reasons.**

- `verify:T8` — confirmed: Quotes check out (t08:24 loads only the last half-move; ADR-0003:19, data-model:139/145 need the repetition history read back), and neither T5, T6, T9 nor T8's 'What' promises any other way to supply it to the reloaded Game.

#### T8-F2 · dod-not-verifiable · high

**Claim.** The task note says an agent loop proves unit tests, but once T8 makes `make test` start Postgres first, no existing or promised command runs unit tests without Docker and .env. The sandbox cannot read .env, and the .devcontainer files show no Docker CLI. Jest has a single root set and regex, and CLAUDE.md forbids calling jest directly. This also blocks the in-memory and unit test DoDs of later tasks (for example T9) in agent loops. Fix: T8 should add a unit-only make target (for example `make test-unit`, with a naming or path split for integration tests) and name it in Notes and DoD.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t08-drizzle-game-repository.md:34 — "`make test` first starts Postgres (`docker compose up -d --wait postgres`)"; same file, Notes — "An agent loop proves unit tests, `make lint` and `make typecheck`"; Makefile:7-8 — "test:" / "pnpm -r test" (no unit-only target); apps/server/jest.config.ts:6 — "testRegex: '.*\\.(spec|test)\\.ts$',"
```

**Verifier reasons.**

- `verify:T8` — confirmed: No unit-only make target or Jest split exists or is promised and the devcontainer has no Docker CLI; root 'pnpm test' and the server 'test' script skip the Docker start but also run the integration specs, so they cannot prove unit tests alone.

#### T8-F3 · dod-not-verifiable · medium

**Claim.** AC-25b and AC-29b are claimed, but no DoD item tests closing the open rematch offers of given players inside the game-creation transaction, or `listActive()`. No item tests that a failed save rolls back the whole transaction (games, half_moves, game_commands) either. The DoD can pass with these missing or broken. Add integration test bullets for each. 'Only one open rematch offer per game' checks a different rule.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t08-drizzle-game-repository.md:30 — "- Close the open rematch offers of given players inside the same transaction (AC-25b)."; same file:33 — "- `listActive()` for boot."; same file:42-47 — the DoD list runs from "a full round-trip of every column;" to "only one open rematch offer per game." with no item for closing by player, listActive or rollback
```

**Verifier reasons.**

- `verify:T8` — confirmed: The DoD (t08:40-48) and the tasks.json dod have no item for closing offers by player (t08:30), listActive() (t08:33) or rollback of a failed save, although AC-25b and AC-29b are claimed.

#### T8-F4 · architecture · medium

**Claim.** files_hint omits files the task needs. A full round-trip requires rebuilding the Game aggregate from stored rows (version, match_id, previous_game_id, finished_at, draw flags and so on). T5 and T6 promise only creation from pairing data and no restore factory, so T8 will likely have to edit domain/game.ts (pure TS, no Drizzle types). The integration test file (and any test DB helper) is not listed either.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t08-drizzle-game-repository.md:36 — "**Files:** `apps/server/src/game/domain/ports/game-repository.ts`, `apps/server/src/game/infrastructure/drizzle-game-repository.ts`, `Makefile`, `apps/server/package.json`, `.env.example`"; docs/features/game-play/tasks/t05-game-aggregate-core.md, What — "Create a game from pairing data: players snapshot (id, nickname, rating?), colours, time control, status `active`, the start position."
```

**Verifier reasons.**

- `verify:T8` — confirmed: files_hint (t08:36) lists no domain/game.ts, integration test or DB helper, and T5/T6 (both todo) promise only creation from pairing data and new actions, with no restore factory.

#### T8-F5 · architecture · low

**Claim.** The DoD omits `make arch`, although T8 adds a domain port and an infrastructure adapter under apps/server/src and the server rule requires the check before any such commit. Add '`make arch` is green'.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t08-drizzle-game-repository.md:48 — "- [ ] `make lint` and `make typecheck` are green."; .claude/rules/server-architecture.md:21 — "`make arch` must pass before any commit that touches `apps/server/src`."
```

**Verifier reasons.**

- `verify:T8` — confirmed: t08:48 names only make lint and make typecheck, neither of which runs depcruise, while server-architecture.md:21 requires make arch before commits touching apps/server/src.

### T9

#### T9-F1 · dependency-graph · high

**Claim.** T9 needs to check whether a commandId was already accepted before running the domain, but its only dep path to persistence (T8) promises no such lookup. T8 detects a duplicate only when it inserts during save. A repeat of an accepted half-move would be rejected by the domain (not your turn) and never reach save, so the DoD item 'same commandId twice gives one half-move and the same ack' cannot be met. T9 has to add a lookup to the T8 port and to the Drizzle adapter, and neither file is in its files_hint.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t09-command-pipeline.md:26 — "- idempotency by `commandId`;"; docs/features/game-play/tasks/t08-drizzle-game-repository.md:24 — "- Load a game by id, with the last half-move and the open rematch offer."; t08-drizzle-game-repository.md:28 — "- insert into `game_commands` (a duplicate `commandId` → returns the original outcome)."; docs/features/game-play/sad.md:445 — "S->>D: check idempotency key commandId within this game"; t09-command-pipeline.md:7 — files_hint has no domain/ports/game-repository.ts or infrastructure/drizzle-game-repository.ts
```

**Verifier reasons.**

- `verify:T9` — confirmed: T8 (todo) promises only load plus save with duplicate detection on insert (t08:24,28), while sad.md:445 and data-model.md:156 need a pre-domain lookup: rejected commands are not recorded, so a repeated accepted move would fail the turn check before reaching save; neither port nor adapter is in T9's files_hint.

#### T9-F2 · architecture · medium

**Claim.** The GameBroadcaster port (and the timer arm hook) has no layer or file. The SAD keeps every port except EventPublisher in domain/, but a domain port cannot carry the application-level snapshot read model (domain-only-own-domain). The task must say whether the port lives in application/ (a second override of the SAD) or lives in domain/ports and passes only domain types or ids, and add the file to files_hint. T14 implements this port, so the choice fixes T14's contract.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t09-command-pipeline.md:28 — "after commit: notify a `GameBroadcaster` port (implemented by the gateway in T14)"; t09-command-pipeline.md:30 — "- Arm hook for the timer (T10)."; t09-command-pipeline.md:47 — "The snapshot read model is application-level."; docs/features/game-play/sad.md:167 — "All other ports stay in `domain`."; apps/server/.dependency-cruiser.cjs — "name: 'domain-only-own-domain' ... to: { path: '^src/', pathNot: '^src/$1/domain/' }"; t09-command-pipeline.md:7 — files_hint lists event-publisher.ts but no broadcaster or arm-hook file
```

**Verifier reasons.**

- `verify:T9` — confirmed: No task or doc places GameBroadcaster or the arm hook; sad.md:167 keeps other ports in domain, domain-only-own-domain bars them from carrying the application snapshot (t09:47), and files_hint names no file for them (the command-queue/ directory could host one, but the task does not say so).

#### T9-F3 · dod-not-verifiable · medium

**Claim.** The DoD item 'a rejected command publishes nothing' contradicts the contract for a move that arrives after the deadline. That command is rejected with game.over, yet it ends the game by Timeout and must publish GameEnded. A test cannot satisfy both this item as worded and the AC-10 flow. Reword it, for example: a rejected command that changes no state publishes nothing; a late move publishes GameEnded once and no MoveMade. The late-move commit also needs its own test.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t09-command-pipeline.md:42 — "a rejected command publishes nothing."; docs/features/game-play/contracts/events.md:152 — "`game.over` (incl. own deadline already passed — the game ends by Timeout first, AC-10)"; docs/features/game-play/sad.md:463 — "S-->>UI: ack rejected game over, with the result"; sad.md:465 — "S->>S: publish GameEnded after commit"
```

**Verifier reasons.**

- `verify:T9` — confirmed: events.md:152 and sad.md:460-465 make a late move rejected with game.over while it commits the Timeout and publishes GameEnded, contradicting the unqualified 'a rejected command publishes nothing' (t09:42, same wording in tasks.json); line 41 tests only which side of the deadline wins, not that publish.

#### T9-F4 · architecture · low

**Claim.** 'load → domain → save in one transaction' asks application/ to control a transaction that spans the load. application/ may not import Drizzle, and the T8 port offers a plain load plus a transactional save guarded by a version check, with no unit-of-work port. Either reword it to 'load, then save in one version-checked transaction' (the per-game queue keeps the order), or name a transaction port and add it to T9 or T8.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t09-command-pipeline.md:27 — "- load → domain → save in one transaction;"; docs/features/game-play/tasks/t08-drizzle-game-repository.md:25 — "- Save in one transaction:"; .claude/rules/server-architecture.md — "`application` → `domain` (own BC) and `shared/events`."
```

**Verifier reasons.**

- `verify:T9` — confirmed: t09:27 literally puts the load inside one transaction, but T8 offers only load and a transactional save and no unit-of-work port (the Drizzle ban in application/ is a prose rule, not a depcruise check); any rewording should respect ADR-0003(a), which says the deadline is compared 'inside the transaction'.

### T10

#### T10-F1 · dependency-graph · medium

**Claim.** T10 works against the TimeSource port (arming deadlines, sweep, lateness), but no task creates the production SystemTimeSource that the SAD places in infrastructure. T3 delivers only the abstract port, and T10's files_hint does not list an implementation. The fake-time tests are not blocked, but TimerService cannot be bound at runtime (T17) unless T10 or another task adds it, for example infrastructure/system-time-source.ts.

**Evidence (verbatim).**

```text
docs/features/game-play/sad.md:183 — "├── infrastructure/  DrizzleGameRepository, ChessJsRules, SystemTimeSource, NodeTimerScheduler,"; docs/features/game-play/tasks/t03-clock-spike.md:28 — "- `TimeSource` port (abstract class)."; docs/features/game-play/tasks/t10-timer-service.md:7 — files_hint lists only timer-service.ts, check-time.ts, game-scheduler.ts and node-timer-scheduler.ts. A grep of tasks/ finds no task that names SystemTimeSource.
```

**Verifier reasons.**

- `verify:T10` — confirmed: The quotes check out (sad.md:183, t03:28, t10:7); SystemTimeSource appears in no task or source file, T10's dependency chain yields only the abstract port, and T17 says it binds ports but lists no time-source implementation file.

#### T10-F3 · dod-not-verifiable · low

**Claim.** The only command that runs T10's tests is `make test`. After T8 (a transitive dep) it also starts Postgres, migrates the test database and runs the integration tests, which cannot connect from the agent sandbox. T8 says an agent loop proves unit tests but names no unit-only command, and T10 records no such split. The fake-time test item is therefore provable only by a person outside the sandbox, or needs an agreed unit-only target.

**Evidence (verbatim).**

```text
Makefile:8 — "pnpm -r test" (the only test target); docs/features/game-play/tasks/t08-drizzle-game-repository.md:53 — "The Claude sandbox cannot read `.env` by design (`sandbox.filesystem.denyRead`), so the integration tests cannot connect from inside it."; docs/features/game-play/tasks/t10-timer-service.md:34 — "- [ ] Tests with a fake scheduler and fake time pass for:"
```

**Verifier reasons.**

- `verify:T10` — confirmed: Makefile:7-8 is the only test target and T8 (t08:34, t08:53) will make it need Postgres and .env, with no unit-only make target; caveat: the server `test` package script with a path filter could run the unit tests, but that bypasses the make-targets rule in CLAUDE.md.

### T11

#### T11-F1 · dependency-graph · high

**Claim.** T11 maps every unique violation to GameNotStarted, but the contract and flow say a duplicate matchId is ignored with no event. Telling the two violations apart needs a typed duplicate-matchId outcome from the repository. T8 promises only PlayerHasActiveGame, and T11's files_hint has no repository port or adapter. Fix: state 'duplicate matchId -> ignored, no event' in What and DoD, and have T8 (or T11, with game-repository.ts and drizzle-game-repository.ts in files_hint) return a distinct duplicate-match result.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t11-integration-events-and-game-creation.md:30 — "A unique violation → `GameNotStarted { matchId, reason }`."; docs/features/game-play/contracts/events.md:231 — "duplicate `matchId` → ignored, no event; a player already has an active game → `GameNotStarted`"; docs/features/game-play/sad.md:342 — "S->>S: ignore - no second game, no event"; docs/features/game-play/tasks/t08-drizzle-game-repository.md:29 — "A PK violation becomes a typed `PlayerHasActiveGame`."
```

**Verifier reasons.**

- `verify:T11` — confirmed: t11:30 maps any unique violation to GameNotStarted, but events.md:231 and sad.md:340-345 require a duplicate matchId to be ignored (uq_games_match_id, not a PK), while t08:29 promises a typed result only for PK violations and T11's files_hint has no repository port or adapter.

#### T11-F2 · dependency-graph · medium

**Claim.** AC-25b needs the players of a game whose rematch offer was closed to get a game:snapshot push. T11 never calls the GameBroadcaster port from T9, and T8's close operation does not promise to return the affected game ids, so the use case cannot know which games to broadcast. No later task's What clearly takes over this push for the pairing path. Fix: T8 returns the affected game ids, and T11 notifies GameBroadcaster for each after commit, with a test.

**Evidence (verbatim).**

```text
docs/features/game-play/contracts/events.md:162 — "Starting another game cancels open rematch offers inside that game's creation transaction (AC-25b); players of the affected game get a `game:snapshot` push."; docs/features/game-play/tasks/t11-integration-events-and-game-creation.md:27-28 — "close the open rematch offers of both players (AC-25b); / after commit, arm the abort timer (...) and publish `GameStarted`."; docs/features/game-play/tasks/t08-drizzle-game-repository.md:30 — "Close the open rematch offers of given players inside the same transaction (AC-25b)."
```

**Verifier reasons.**

- `verify:T11` — confirmed: events.md:162 and sad.md:704-708 (AC-25b) require the opponent to be told after the creation transaction, but T11 never mentions GameBroadcaster, t08:30 returns no affected game ids, and neither T14 nor T16 specifies this push for the pairing path.

#### T11-F3 · dod-not-verifiable · medium

**Claim.** Behaviour that T11 claims has no DoD test, so a green run does not prove it: AC-25b (open rematch offers of both players closed), AC-32 (abort timer armed at creation, after commit) and idempotency by matchId (a redelivered MatchCreated creates nothing and publishes nothing). Fix: add one DoD test for each.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t11-integration-events-and-game-creation.md:37-43 — the test list is "creates one game ... and `GameStarted` follows the commit; a player with an active game gets `GameNotStarted`...; a throwing consumer...; an aborted game publishes no `GameEnded`; `GameEnded` is published once; `UuidV7IdGenerator`..." with no rematch-offer, abort-timer or duplicate-matchId item; same file:27 — "close the open rematch offers of both players (AC-25b)"; docs/features/game-play/contracts/events.md:290 — "**`MatchCreated` handling:** idempotent by `matchId` (`uq_games_match_id`)."
```

**Verifier reasons.**

- `verify:T11` — confirmed: T11's DoD (t11:37-45) and its tasks.json dod have no test for closing rematch offers, arming the abort timer at creation or ignoring a redelivered matchId, and lint, typecheck and arch would not prove any of them.

#### T11-F4 · deps-tools · low

**Claim.** The in-process bus mechanism is not chosen. @nestjs/event-emitter, the ADR's example, is not installed and not named in T11; only uuid is. The task also does not say how the MatchCreated handler subscribes: the application layer may not import the infrastructure adapter. Fix: either name `pnpm add @nestjs/event-emitter`, or say to use node:events / rxjs and where the subscription is defined (an application-level port, or binding in game.module in T17).

**Evidence (verbatim).**

```text
docs/features/game-play/adr/0006-in-process-event-bus-published-after-commit.md:30 — "one in-memory implementation (e.g. `@nestjs/event-emitter`)"; apps/server/package.json:23-30 — the dependencies block lists contracts, @nestjs/common, core, platform-node, reflect-metadata and "rxjs": "^7.8.2", with no @nestjs/event-emitter; apps/server/.dependency-cruiser.cjs:48 — "to: { path: '^src/($1/(infrastructure|presentation)/|infrastructure/)' },"
```

**Verifier reasons.**

- `verify:T11` — confirmed: @nestjs/event-emitter is neither in apps/server/package.json nor installed, T11 names only uuid and 'the in-process adapter' with no subscription mechanism, and T9 and T17 define none either; rxjs or node:events would work, so low severity is right (a grep also surfaced an earlier audit file; the verdicts rest on the source files).

### T13

#### T13-F1 · dod-not-verifiable · medium

**Claim.** The DoD only proves that the dev adapter refuses NODE_ENV=production. ADR-0008 and the test plan require more: the adapter is disabled outside `make dev` / development. Nothing in the Makefile, package scripts or docker-compose sets NODE_ENV, so with NODE_ENV unset the adapter would bind and the DoD would still be green. Decide the rule before starting, for example allow binding only on an explicit development marker. Then add a DoD test for the unset case, and name where the marker is set, adding that file to files_hint.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t13-current-person-adapters.md:36 — "- the dev adapter throws when bound with `NODE_ENV=production`."; docs/features/game-play/adr/0008-cloudflare-access-identity-until-auth-feature.md:53 — "Local development uses a dev-only adapter, disabled outside `make dev`."; docs/features/game-play/test-plan.md:201 — "Dev-only identity adapter refuses to start outside development (U, T13)."; Makefile:5 — "pnpm -r --parallel dev" (no NODE_ENV is set here; a grep for NODE_ENV in Makefile, package.json, apps/server/package.json, apps/server/src and docker-compose.yml finds nothing)
```

**Verifier reasons.**

- `verify:T13` — confirmed: t13:36 (and What, line 27) only covers NODE_ENV=production, while ADR-0008:53 and test-plan:201 require refusal outside make dev/development; nothing in the Makefile, package scripts, compose, .env.example, server source or devcontainer env sets NODE_ENV, and neither T1 (done) nor T24 promises to, so an unset value could bind with the DoD green (any new marker would also have to be set by T23's harness, which does not use make dev).

#### T13-F2 · dod-not-verifiable · medium

**Claim.** 'A handshake with a dev identity' has no defined shape: the task does not say which header, cookie, auth field or query parameter carries the player id, or what plain handshake type the domain port takes. A test can pass against an invented shape without proving what T14 and the T23 browser sessions will send. The events contract also says the handshake carries no client-chosen identity and does not define the dev exception. Fix the dev handshake field in the task or in events.md before starting.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t13-current-person-adapters.md:25 — "resolves the player id the local session presents;"; docs/features/game-play/tasks/t13-current-person-adapters.md:34 — "a handshake with a dev identity resolves to the player;"; docs/features/game-play/contracts/events.md:36 — "The handshake carries **no** game data and no client-chosen identity."
```

**Verifier reasons.**

- `verify:T13` — confirmed: t13:23-25 and 34 name no header, cookie, auth or query field and no plain handshake type, and no task, events.md (lines 35-36 only say 'dev-only adapter' and 'no client-chosen identity') or other feature doc defines one; T14 and T23 only refer back to the adapter.

### T14

#### T14-F1 · deps-tools · medium

**Claim.** T14 requires schema-validated DTOs that reject unknown fields, but names no validation library and no hand-written alternative. The install bullet covers only the Socket.IO packages, no validator is installed, and none of the direct dependency tasks (T2, T9, T12, T13) names one. An agent would have to choose and install an unnamed package, or decide to hand-write validation. The task should name the packages (for example class-validator and class-transformer) or say the validation is hand-written.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t14-game-gateway-core.md:28 — "- DTO validation: an unknown field → `game.invalid_message`."; docs/features/game-play/tasks/t14-game-gateway-core.md:23 — "- Install `@nestjs/websockets`, `@nestjs/platform-socket.io` and `socket.io` (`pnpm add` in `apps/server`), and `socket.io-client` as a dev dependency"; apps/server/package.json:23 — "\"dependencies\": {" (the block holds @chessboost/contracts, @nestjs/common, @nestjs/core, @nestjs/platform-node, reflect-metadata, rxjs; no validation library); docs/features/game-play/contracts/events.md:295 — "Validator: none in the repo yet — sad.md §8 requires schema-validated DTOs with unknown fields rejected; the library is chosen in implement-tasks."
```

**Verifier reasons.**

- `verify:T14` — confirmed: All cited quotes check out (t14:23 and t14:28, events.md:295); apps/server/package.json has no validation library (zod is in the store only as a transitive package), neither T14 nor T2/T9/T12/T13 names one or says validation is hand-written, and the sad.md and ADRs do not choose one.

### T15

#### T15-F1 · dod-not-verifiable · medium

**Claim.** T15 claims AC-14, AC-14b, AC-20 and AC-32b, but its DoD has no item for several socket-level checks the test plan assigns to T15. Missing: decline or answer-by-move removes the offer and tells the offerer (AC-14, so `game:decline_draw` need not be exercised at all); the offer waits and cannot be withdrawn (AC-14b); late resign, cancel and draw actions on an ended game are refused and the stored outcome is unchanged (AC-20); the draw offer is refused in the abort window (AC-32b, only resign is listed). The listed DoD could pass with these unproven. Suggested fix: add these cases to the DoD.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t15-resign-cancel-draw-slice.md:35 — "- resign in the abort window → `game.not_started`;" (the DoD list at lines 30-36 has no decline, ended-game refusal or abort-window draw-offer item). docs/features/game-play/test-plan.md:103 — "| AC-20 | late actions over the real channel are refused | I | refused for both players; stored end and reason unchanged | T15 |". test-plan.md:82 — "| AC-14 | declined or answered-by-move offer disappears | U, I | offer gone, offerer told it was declined | T6, T15 |". test-plan.md:167 — "| AC-32b | Cancel and refusals over the real channel | I | Cancel aborts; resign / draw offer refused | T15 |"
```

**Verifier reasons.**

- `verify:T15` — confirmed: The T15 DoD (lines 30-37) has no decline or answer-by-move, no-withdraw, ended-game refusal or abort-window draw-offer item, although test-plan.md assigns these I-level checks to T15 and no other task's DoD (T6 is domain unit only; T14 and T23 do not cover them) proves them over the socket; the test plan may still lead implement-tasks to write them, but the DoD does not require them.

#### T15-F2 · dod-not-verifiable · low

**Claim.** An agent working in the sandbox cannot prove the socket integration DoD item if the tests use the real PostgreSQL, as the test plan requires. T8 says the sandbox cannot read `.env`, so a person must run `make test` outside it. T15 does not record this split, so an agent loop could keep retrying a connection error.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t15-resign-cancel-draw-slice.md:30 — "- [ ] Socket integration tests pass for:". docs/features/game-play/tasks/t08-drizzle-game-repository.md:53 — "the integration tests cannot connect from inside it. An agent loop proves unit tests, `make lint` and `make typecheck`; the integration DoD items are proven by a person running `make test` outside the sandbox."
```

**Verifier reasons.**

- `verify:T15` — confirmed: T8 line 53 and settings.json confirm that .env is unreadable in the sandbox, docker-compose.yml has no default credentials, only 'pnpm install' is excluded from the sandbox, and T15 has no note recording the agent/person split that T8 and T23 record.

### T16

#### T16-F2 · architecture · high

**Claim.** files_hint misses files that the snapshot and accept requirements force T16 to change. (a) application/get-snapshot.ts, where T9 leaves the rematch fields null until T16. (b) domain/ports/game-repository.ts and infrastructure/drizzle-game-repository.ts. T8 plans a load of the open offer but no lookup of the new game by previous_game_id for rematchGameId. It also plans no single operation that records the accept command on the ended game, closes the offer and inserts the new game in one transaction. application/ may not reach Drizzle directly, so this has to go through the port.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t16-rematch-slice.md:7 — "files_hint: ["apps/server/src/game/application/rematch/", "apps/server/src/game/presentation/game.gateway.ts"]"; t16-rematch-slice.md:30 — "The snapshot fills `rematchOfferedBy` / `rematchGameId`."; t09-command-pipeline.md:29 — "the rematch fields stay null until T16."; t08-drizzle-game-repository.md:24 — "Load a game by id, with the last half-move and the open rematch offer."; apps/server/.dependency-cruiser.cjs rule 'application-no-outer-layers' — "application/ depends on domain/ and shared/events only."
```

**Verifier reasons.**

- `verify:T16` — confirmed: T16 must fill the fields T9:29 leaves null (get-snapshot.ts, not in files_hint), and no dep promises a previous_game_id lookup or a command-ledger insert inside the creation transaction (T8 does already plan closing offers there).

#### T16-F3 · architecture · medium

**Claim.** The design puts rematch offers in the Game aggregate in domain/, but T5 and T6 add no rematch rules and T16's files_hint has no domain/ path. The rules 'only on an ended game' and 'a repeat is one offer', with their typed errors, would have to be added in domain/game.ts (or a new rematch-offer file) and domain/errors.ts, or they end up in application/rematch/ against the sad decomposition. The task should say which and list the files.

**Evidence (verbatim).**

```text
docs/features/game-play/sad.md:175 — "domain/          Game aggregate (position, clocks, draw/rematch offers, status, game-end precedence),"; docs/features/game-play/tasks/t16-rematch-slice.md:7 — "files_hint: ["apps/server/src/game/application/rematch/", "apps/server/src/game/presentation/game.gateway.ts"]"; t16-rematch-slice.md:24 — "An offer is allowed only on an ended game, otherwise `game.rematch_not_allowed`. A repeat press is one offer."
```

**Verifier reasons.**

- `verify:T16` — confirmed: sad.md:175 puts rematch offers in the Game aggregate, T5 and T6 add no rematch rules, and T16 has no domain/ path and does not say where its ended-only and one-offer rules live.

#### T16-F4 · architecture · medium

**Claim.** ADR-0007 requires rematch accept to create the game through the same use case as MatchCreated. That means changing or extracting T11's application/create-game-from-pairing.ts, which is neither in files_hint nor mentioned in What. The same path also has to cover AC-25b, which T16 claims: the contract requires a game:snapshot push to players of a game whose offer was closed by another game's creation. T11 only closes the offers, and T16's What and DoD never mention this push or an AC-25b test, although test-plan.md assigns it to T16 among others.

**Evidence (verbatim).**

```text
docs/features/game-play/adr/0007-game-context-owns-rematch-and-presence.md:30 — "acceptance creates the new game through the same use case as `MatchCreated`"; docs/features/game-play/contracts/events.md:162 — "Starting another game cancels open rematch offers inside that game's creation transaction (AC-25b); players of the affected game get a `game:snapshot` push."; t11-integration-events-and-game-creation.md:27 — "close the open rematch offers of both players (AC-25b);"; test-plan.md:125 — "offer closed inside the game-creation transaction; the other player notified | T8, T11, T16"
```

**Verifier reasons.**

- `verify:T16` — confirmed: ADR-0007:30 requires the same creation use case, but create-game-from-pairing.ts is absent from T16, and no task's What or DoD delivers the AC-25b game:snapshot push (events.md:162) or its test, although test-plan.md:125 assigns it partly to T16.

#### T16-F5 · architecture · low

**Claim.** The three new gateway handlers need payload DTO validation and error mapping for the rematch codes. T14 puts these in presentation/dto/ and presentation/error-mapping.ts, but T16's files_hint lists only the gateway.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t14-game-gateway-core.md:34 — "`apps/server/src/game/presentation/dto/`, `apps/server/src/game/presentation/error-mapping.ts`"; t15-resign-cancel-draw-slice.md:24 — "The 5 gateway handlers with DTOs and error mapping."; t16-rematch-slice.md:31 — "Gateway handlers `game:offer_rematch`, `game:accept_rematch`, `game:close_rematch`."
```

**Verifier reasons.**

- `verify:T16` — confirmed: T14:34 creates presentation/dto/ and error-mapping.ts without any rematch handlers or codes promised, and T16's files_hint names only the gateway in presentation/ (a low-impact hint gap; T15 has the same omission).

### T17

#### T17-F1 · architecture · high

**Claim.** `create-pairing` runs as its own process, but the event path it relies on is in-process. MatchCreated would be handled inside the CLI process: the game is created there, the abort timer is armed there and lost on exit, and the running server never arms one until a restart. The server only catches the deadline with the 5 s sweep (WARN, up to about 5 s late). If the CLI boots GameModule/AppModule, it also runs rearmAll() and the sweep as a second timer owner outside the server's per-game queue, and may not exit. With the asynchronous delivery in ADR-0006 it could also exit before the game is created. The task does not say how the CLI composes, waits or shuts down, or how the server learns about the new game.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t17-module-wiring-and-pairing-cli.md:26 — "in production (NAS) runs only inside the server container; in dev and e2e it runs on the host as a server package script"; docs/features/game-play/adr/0004-deadline-clock-with-per-game-timer-rearmed-on-boot.md:55 — "Timers live in one process — another process would need a shared scheduler."; docs/features/game-play/adr/0006-in-process-event-bus-published-after-commit.md:19 — "All contexts run in one Nest process and the stack has no broker"; docs/features/game-play/tasks/t11-integration-events-and-game-creation.md:28 — "after commit, arm the abort timer (the window starts at creation, AC-32) and publish `GameStarted`."
```

**Verifier reasons.**

- `verify:T17` — confirmed: Quotes check out; a host or container script is a separate process, so the in-process bus runs the T11 handler (and its abort timer) there, leaving the server only the 5 s sweep, and neither T17 nor its deps says how the CLI composes, waits, exits or notifies the server.

#### T17-F2 · dependency-graph · high

**Claim.** The CLI must read nicknames from the allowlist mapping, but no dependency creates that mapping. It is defined only in the deferred Cloudflare Access task (T13-CF), which is not in tasks.json or T17's deps. The T13 dev adapter resolves a player id from the local session and has no nickname mapping, and .env.example has no variable for it. The task must define a source of nickname and playerId that matches the dev identities (and add its files), or the two players cannot join.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t17-module-wiring-and-pairing-cli.md:27 — "reads nicknames from the allowlist mapping;"; docs/features/game-play/tasks/deferred/cf-access-adapter.md:10 — "status: "deferred""; docs/features/game-play/tasks/deferred/cf-access-adapter.md:29 — "maps the email to a player id through an allowlist mapping (config variable names in `.env.example`)."; docs/features/game-play/tasks/t13-current-person-adapters.md:25 — "resolves the player id the local session presents;"
```

**Verifier reasons.**

- `verify:T17` — confirmed: T17:27 needs an allowlist mapping that only the deferred T13-CF defines; T13's dev adapter has no nicknames, .env.example has no variable for it, and no dep or T17 files_hint creates one.

#### T17-F3 · dependency-graph · high

**Claim.** T17 must bind every port, but no task creates the production TimeSource adapter. T3 delivers only the abstract port, and SystemTimeSource appears in the SAD layout but in no task file or files_hint. T17 would have to write game/infrastructure/system-time-source.ts, which is missing from its What and files_hint.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t17-module-wiring-and-pairing-cli.md:23 — "`game.module.ts` binds every port to its implementation."; docs/features/game-play/tasks/t03-clock-spike.md:31 — "**Files:** `apps/server/src/game/domain/clock/`, `apps/server/src/game/domain/ports/time-source.ts`"; docs/features/game-play/sad.md:183 — "infrastructure/  DrizzleGameRepository, ChessJsRules, SystemTimeSource, NodeTimerScheduler,"
```

**Verifier reasons.**

- `verify:T17` — confirmed: SystemTimeSource appears only at sad.md:183; T3 delivers just the abstract port, no task file or files_hint creates the adapter, and T17's What and files_hint omit it.

#### T17-F4 · deps-tools · medium

**Claim.** Booting against the local PostgreSQL and running `create-pairing` both need DATABASE_URL in the process environment. The `dev` script loads no env file, `make dev` exports none, and T8 adds env loading only to the `test` script. T17 does not name env loading (for example `--env-file-if-exists=../../.env`) for the `dev` or `create-pairing` scripts.

**Evidence (verbatim).**

```text
apps/server/package.json:5 — ""dev": "nest start --watch","; Makefile:3-5 — "dev: / docker compose up -d --wait postgres / pnpm -r --parallel dev"; docs/features/game-play/tasks/t08-drizzle-game-repository.md:34 — "The server `test` script loads variables with Node's `--env-file-if-exists=../../.env` (no `dotenv`)."
```

**Verifier reasons.**

- `verify:T17` — confirmed: The dev script and Makefile load no env file, no dotenv or ConfigModule is present, T8 covers only the test script, and neither T17 nor T7 names env loading for dev or create-pairing.

#### T17-F5 · dod-not-verifiable · medium

**Claim.** The boot test with an overdue game has no defined setup or file, and the DoD never requires `make test`. Once GameModule is bound, the existing AppModule tests (one calls app.init(), so rearmAll runs) need a database. The app connection reads DATABASE_URL, not TEST_DATABASE_URL, so booting in tests can hit the dev database or fail without one. The task does not say whether to use an in-memory repository override or chessboost_test (runnable only by a person outside the sandbox). apps/server/test/ is not in files_hint.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t17-module-wiring-and-pairing-cli.md:37 — "A boot test with an overdue game ends it exactly once."; apps/server/test/app.bootstrap.spec.ts:7 — "await app.init();"; docs/features/game-play/tasks/t07-drizzle-schema-and-generated-migration.md:24 — "the `DATABASE_URL` name comes from `.env.example`"; docs/features/game-play/tasks/t08-drizzle-game-repository.md:34 — "the dev database is never touched."
```

**Verifier reasons.**

- `verify:T17` — confirmed: T17's DoD omits make test and names no test file or DB setup, and app.init in the existing test would run rearmAll against DATABASE_URL; test-plan.md (AC-29b, level I) implies real PostgreSQL, but the task does not carry that over or add apps/server/test/ to files_hint.

#### T17-F6 · dod-not-verifiable · medium

**Claim.** No existing command proves 'the server boots against the local PostgreSQL and logs the re-armed count' or '`create-pairing` creates a game both players can `game:join`'. The DoD names no test or smoke script for either, and `make dev` is a long-running watch process that needs .env and Docker. The automated proof only arrives with T23, which depends on T17. The task should name an integration test or a manual check done by a person.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t17-module-wiring-and-pairing-cli.md:35 — "The server boots against the local PostgreSQL and logs how many games it re-armed."; docs/features/game-play/tasks/t17-module-wiring-and-pairing-cli.md:36 — "`create-pairing` creates a game that both players can `game:join`."; Makefile:3-5 — "dev: / docker compose up -d --wait postgres / pnpm -r --parallel dev"
```

**Verifier reasons.**

- `verify:T17` — confirmed: No test, script or target named for T17 proves a joinable game or the boot log against local PostgreSQL; a person could watch the log under make dev (once env loading exists), but the DoD does not say so, and the e2e proof (T23) comes after T17.

### T19

#### T19-F1 · dependency-graph · high

**Claim.** T19 needs useGame(id) to expose the player's colour (`you`, sent only in the game:join ack), live presence from the `game:presence` push, and the join rejection `game.not_found`. Its only web dep, T18, promises none of these: it takes state from `game:snapshot` and its ACs do not include AC-31. apps/web/app/composables/useGame.ts is also not in T19's files_hint. Either add these outputs to T18, or add useGame.ts to T19.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t18-use-game-composable.md:27 — "- connect and `game:join`; state comes from `game:snapshot`;"; t19-game-page-and-snapshot-mapping.md:28 — "- board orientation from `you`;"; t19:30 — "A not-found state for `game.not_found`."; docs/features/game-play/contracts/events.md:69 — "| `you` | `\"white\" \| \"black\"` | only on `game:join` |"; events.md:169 — "| `game:presence` | `{ gameId: uuid, presence: { white: boolean, black: boolean } }` |"
```

**Verifier reasons.**

- `verify:T19` — confirmed: T18 (t18:27, DoD 36-41) promises only join plus state from `game:snapshot`, with nothing about `you`, the `game:presence` push or `game.not_found`, and no AC-31; T18 is todo, and useGame.ts is absent from T19's files_hint although T19 needs all three (t19:28-30, events.md:69/169).

#### T19-F2 · dependency-graph · medium

**Claim.** The abort countdown (AC-33) needs a local tick of `abortRemainingMs`, but no task promises one. T18 counts down only for the active side, and `clock.running` is null during the abort window. T19 should state where this tick lives (useGame.ts in T18, or the T19 page). As written, the countdown can render as a frozen number and still pass the T19 DoD.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t18-use-game-composable.md:28 — "- local countdown with monotonic time from receipt, active side only;"; docs/features/game-play/contracts/events.md:107 — "derived: side to move when `status = active` and `halfMoveCount ≥ 2`, else null | main clock does not run in the abort window (AC-33)"; t19-game-page-and-snapshot-mapping.md:29 — "the `abortRemainingMs` countdown in place of the main clock."
```

**Verifier reasons.**

- `verify:T19` — confirmed: T18 ticks the active side only (t18:28, DoD line 40) and `running` is null in the abort window (events.md:107); T19 does name a "countdown" (t19:29) but not where it ticks, lists it under the pure `snapshotToView`, and its DoD and T23 would accept a static value.

#### T19-F3 · architecture · medium

**Claim.** files_hint omits apps/web/app/components/game/GameScreen.vue, which the "What" cannot be done without. GameScreen renders MoveList unconditionally and is the only path that passes props to PlayerClock (presence, abort countdown). It also always renders BoostCounter and BoostStatus from `schedule`, so "empty" boost fields would still show boost-counter text. Add GameScreen.vue to files_hint and say whether the boost UI is hidden. T20-T22 already depend on T19, so the GameScreen lane order holds, although T20's note calls T20 first in that lane.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t19-game-page-and-snapshot-mapping.md:7 — "files_hint: [\"apps/web/app/pages/game/[id].vue\", \"apps/web/app/lib/snapshot-to-view.ts\", \"apps/web/app/types/game.ts\", \"apps/web/app/components/game/PlayerClock.vue\"]"; t19:31 — "Boost fields stay empty. `MoveList` is hidden (PRD §3 non-goal)."; apps/web/app/components/game/GameScreen.vue:61 — "<MoveList class=\"min-h-0 flex-1 [grid-area:moves]\" :moves=\"game.moves\" :ply-count=\"game.plyCount\" />"; GameScreen.vue:32 — "<BoostCounter orientation=\"horizontal\" :schedule=\"game.schedule\" />"
```

**Verifier reasons.**

- `verify:T19` — confirmed: GameScreen.vue renders MoveList unconditionally (line 61) and boost text from `schedule` (lines 32/43/54) but is not in T19's files_hint; caveat: presence could reach PlayerClock inside the `player` object without editing GameScreen, yet hiding MoveList still needs a file outside the hint.

### T20

#### T20-F1 · deps-tools · low

**Claim.** T20 needs a move-sound audio file under apps/web/public/sounds/. No such file or directory exists, and the task names no file, source or licence, and no way to generate one. An implementing agent has to invent or obtain a binary asset. Component tests can pass with play() stubbed, so the DoD can be green while AC-01's audible sound is missing. Suggested: name the file and its source and licence in the task (with a NOTICE.md, as for pieces/), or commit the asset before the run.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t20-board-moves-and-promotion.md:30 — "`apps/web/public/sounds/`"; docs/features/game-play/tasks/t20-board-moves-and-promotion.md:28 — "- The move sound plays once per new `halfMoveCount`, for both sides' moves."; apps/web/public holds only pieces/ (no sounds/), and apps/web/public/pieces/NOTICE.md:1 — "# Chess piece artwork" covers only the piece SVGs.
```

**Verifier reasons.**

- `verify:T20` — confirmed: Quotes at t20:28 and t20:30 check out; there is no apps/web/public/sounds/ and no tracked audio file, neither T20 nor T18/T19 names a file, source or licence, and no DoD item requires the asset to exist, so a stubbed play() would pass.

#### T20-F2 · dependency-graph · medium

**Claim.** The GameScreen.vue lane T20 -> T21 -> T22 is not fully encoded in deps. T22 depends only on T19, so a scheduler that follows tasks.json can run T22 alongside T20, and both edit GameScreen.vue. _epic.md also still says T20 runs in parallel with T21 and T22, which contradicts its own lane, T20's Notes and T21's dep on T20. Suggested: add T21 to T22's deps and fix _epic.md:125. T20's own dep on T19 is sufficient.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t22-result-screen-and-rematch.md:5 — "deps: [\"T19\"]"; docs/features/game-play/tasks/_epic.md:123 — "- `components/game/GameScreen.vue`: T20 → T21 → T22."; docs/features/game-play/tasks/_epic.md:125 — "T20 runs in parallel with T21 and T22."; docs/features/game-play/tasks/t20-board-moves-and-promotion.md:44 — "It edits `GameScreen.vue`, so it does not run in parallel with T21 or T22."
```

**Verifier reasons.**

- `verify:T20` — confirmed: T22 has deps ["T19"] only (t22:5 and tasks.json), and _epic.md:125 contradicts the lane at :123 and t20:44; the order is stated in prose (_epic.md:123 and T22 Notes), so the gap is for a deps-only scheduler (I did not check whether the runner also serializes on overlapping files_hint).

### T21

#### T21-F1 · architecture · high

**Claim.** files_hint and Files list only GameActions.vue and GameScreen.vue, but wiring the actions also needs apps/web/app/pages/game/[id].vue. GameScreen only emits events, and the page is what calls useGame. Without the page change, Cancel, Resign and Offer/Accept/Decline reach no server action, and component tests would still pass. T20 lists the page explicitly for the same kind of wiring.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t21-game-actions.md:7 — "files_hint: ["apps/web/app/components/game/GameActions.vue", "apps/web/app/components/game/GameScreen.vue"]"; docs/features/game-play/tasks/t20-board-moves-and-promotion.md:24 — "`GameScreen.vue` forwards it (add `move` to its `defineEmits`) and passes the pending / rejected state down, `pages/game/[id].vue` calls `useGame.move`."; apps/web/app/components/game/GameScreen.vue:13 — "const emit = defineEmits<{ offerDraw: [], resign: [] }>()"
```

**Verifier reasons.**

- `verify:T21` — confirmed: Quotes check out: GameScreen only emits offerDraw/resign, pages/game/[id].vue does not exist yet (T19 creates it), neither T19 nor T20 promises to wire these actions to useGame, and T21 omits the page from files_hint while T20 lists it for the same wiring.

#### T21-F2 · architecture · high

**Claim.** The draw states need drawOfferedBy and drawBlocked from the snapshot to reach the component through GameView. T19, which creates the snapshot-to-view mapping, does not promise to map either field, and GameView has neither today. T21 will therefore have to edit apps/web/app/types/game.ts and apps/web/app/lib/snapshot-to-view.ts, and both are absent from its files_hint.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t19-game-page-and-snapshot-mapping.md:31 — "`GameView` gets an optional rating and presence. Boost fields stay empty." (the mapping list at lines 24-29 has no drawOfferedBy or drawBlocked); docs/features/game-play/tasks/t21-game-actions.md:27 — "- Draw states:"; apps/web/app/types/game.ts:62 — "export interface GameView {" (no draw-offer fields); docs/features/game-play/contracts/events.md:88 — "the offerer shows «declined» when its offer disappears and its flag turns true (AC-14)"
```

**Verifier reasons.**

- `verify:T21` — confirmed: GameView has no drawOfferedBy/drawBlocked and T19's mapping list does not add them, so T21 must touch files outside files_hint; caveat: editing types/game.ts and snapshot-to-view.ts is the established route but not strictly forced, since the page could pass the two fields as separate props.

#### T21-F3 · dependency-graph · medium

**Claim.** T21 relies on useGame (T18, a transitive dep) for resign, cancel, offer, accept and decline, and for surfacing the game.draw_offer_blocked ack error. T18's What and DoD name no such methods and no error exposure, and T20 only calls useGame.move. No task promises them, so T21 may have to extend apps/web/app/composables/useGame.ts, which is not in its files_hint.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t18-use-game-composable.md:29 — "`commandId = crypto.randomUUID()` per action;" (no action method is named anywhere in What, lines 24-32); docs/features/game-play/tasks/t21-game-actions.md:31 — "`game.draw_offer_blocked` → the message «you can offer a draw again after your next half-move»."
```

**Verifier reasons.**

- `verify:T21` — confirmed: T18 promises only generic per-action commandId/ack handling: neither its What nor DoD, nor any other dep, names resign/cancel/draw methods or exposure of a rejected ack's error code, so the hedged 'may have to extend useGame.ts' holds.

#### T21-F4 · dependency-graph · medium

**Claim.** The test plan gives T21 a component test that shows the result screen with Draw by agreement (AC-13), and AC-11 and AC-13 end on a result screen. GameResult is created by T22, which runs after T21. T21 cannot prove that row, and its DoD silently leaves it out. Either move the row to T22 or state that T21 covers only sending the action.

**Evidence (verbatim).**

```text
docs/features/game-play/test-plan.md:81 — "| AC-13 | accepting a draw shows the result | Cmp | result screen with Draw by agreement | T21 |"; docs/features/game-play/tasks/t22-result-screen-and-rematch.md:23 — "New `GameResult`, composed from `Card` + `Button`, since no existing screen fits."; docs/features/game-play/tasks/t22-result-screen-and-rematch.md:45 — "Runs after T21 in the `GameScreen.vue` lane."
```

**Verifier reasons.**

- `verify:T21` — confirmed: test-plan.md:81 assigns 'result screen with Draw by agreement' to T21, but GameResult does not exist and is created by T22, which runs after T21, and T21's DoD omits that row.

#### T21-F5 · dod-not-verifiable · low

**Claim.** The task says UI copy comes from docs/design/, but that folder defines no text for the Cancel, Accept / Decline, «offered» or «declined» states. design-spec.md covers the New game screen only, and design-system.md only names the button styles. The 'each draw state renders' test can therefore only assert wording the implementer invents. The task should give the strings.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t21-game-actions.md:49 — "- UI copy comes from `docs/design/`."; docs/design/design-spec.md:9 — "# Design spec: New game screen"; docs/design/design-system.md:44 — "| `secondary` / `secondary-foreground` | tonal buttons ("Offer draw") |"
```

**Verifier reasons.**

- `verify:T21` — confirmed: docs/design/ has no draw-state or Cancel copy and no wording for 'offered' or 'declined' is given anywhere; caveat: the task itself does name the Cancel and Accept / Decline labels and gives the blocked message, so the gap is only the offered and declined texts.

### T22

#### T22-F1 · architecture · high

**Claim.** files_hint lists only GameResult.vue and GameScreen.vue, but the result screen cannot be fed or wired through those two files. GameScreen receives only a GameView, which has no status, result, rematchOfferedBy or rematchGameId, and nothing planned by T19 adds them. T22 must also change apps/web/app/types/game.ts, apps/web/app/lib/snapshot-to-view.ts (or pass snapshot fields separately) and apps/web/app/pages/game/[id].vue. The page is where useGame is called, so rematch emits, the ack error and navigation have to be wired there.

**Evidence (verbatim).**

```text
apps/web/app/components/game/GameScreen.vue:12 — "const props = defineProps<{ game: GameView }>()"; apps/web/app/types/game.ts:62-72 — GameView has only plyCount, position, orientation, boosts, effects, schedule, clock, players, moves; docs/features/game-play/tasks/t19-game-page-and-snapshot-mapping.md:31 — "`GameView` gets an optional rating and presence. Boost fields stay empty."; docs/features/game-play/tasks/t20-board-moves-and-promotion.md:24 — "`pages/game/[id].vue` calls `useGame.move`"; docs/features/game-play/tasks/t22-result-screen-and-rematch.md:30 — "**Files:** `apps/web/app/components/game/GameResult.vue`, `apps/web/app/components/game/GameScreen.vue`"
```

**Verifier reasons.**

- `verify:T22` — confirmed: GameScreen takes only { game: GameView } (GameScreen.vue:12), GameView (types/game.ts:62-72) has no status, result or rematch fields, T19 adds only rating and presence (plus clock/abort mapping), and T22's files_hint omits the types, mapper and page where this data and useGame must be wired.

#### T22-F2 · architecture · medium

**Claim.** The rematch actions (offer_rematch, accept_rematch, close_rematch) and exposure of the rejected ack's error code must come from useGame. No task names them: T18 describes actions only generically and its DoD tests only the move path. T22 should say that it adds or verifies them and list apps/web/app/composables/useGame.ts.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t18-use-game-composable.md:29-30 — "`commandId = crypto.randomUUID()` per action; actions are sent only while connected, with an ack and a timeout."; docs/features/game-play/tasks/t22-result-screen-and-rematch.md:38-39 — "New game emits `game:close_rematch` before navigating; `game.player_has_active_game` shows its message."; docs/features/game-play/tasks/t22-result-screen-and-rematch.md:7 — files_hint has no composable
```

**Verifier reasons.**

- `verify:T22` — confirmed: T18 promises actions only generically ('per action') and names no rematch method or ack-error exposure, no other web task does, and useGame.ts is not in T22's files_hint (T22 names just the game:close_rematch event, and the DoD of T18 has a generic refused-while-disconnected action).

#### T22-F3 · dependency-graph · medium

**Claim.** deps is [T19] only, but T22 edits GameScreen.vue after T21 (and so after T20). The order is stated in prose only, so a scheduler reading deps could run T22 in parallel with T20 or T21 on the same file. Add T21 to deps in both the task file and tasks.json; T20 then follows transitively.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t22-result-screen-and-rematch.md:45 — "Runs after T21 in the `GameScreen.vue` lane."; t22-result-screen-and-rematch.md:5 — "deps: ["T19"]"; docs/features/game-play/tasks/tasks.json T22 — "deps": ["T19"]; docs/features/game-play/tasks/t20-board-moves-and-promotion.md — "It edits `GameScreen.vue`, so it does not run in parallel with T21 or T22."
```

**Verifier reasons.**

- `verify:T22` — confirmed: t22:5 and tasks.json have deps [T19] and the _epic graph has no T21->T22 edge, while the order T20->T21->T22 exists only as prose (t22:45, lane note), unlike T21, which encodes it as deps [T19, T20].

#### T22-F4 · dod-not-verifiable · medium

**Claim.** Several claimed behaviours have no DoD item, so the DoD can pass without them: navigation to rematchGameId (AC-22), the opponent offline marker with Accept disabled (AC-24, AC-24b), and the 'rematch will not happen' notice when a waiting offer disappears (AC-25, AC-25b). The notice is also missing from the list of rematch states in What, so 'each rematch state' does not cover it.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t22-result-screen-and-rematch.md:25 — "Rematch states: offer, waiting, accept / decline, cancel."; :26-27 — "Accept is disabled while the offerer is offline." / "An accepted rematch navigates to `rematchGameId`."; :37 — "each rematch state;"; docs/features/game-play/PRD.md:235 — "**Then** the offer disappears and the other player sees that the rematch will not happen"
```

**Verifier reasons.**

- `verify:T22` — confirmed: The DoD (t22:34-39) has no item for navigation to rematchGameId, the offline marker with Accept disabled, or the 'will not happen' notice (absent from the states at t22:25); test-plan.md lists some of these Cmp tests under T22, but the DoD does not reference them.

#### T22-F5 · dod-not-verifiable · medium

**Claim.** AC-21 is claimed but no DoD item proves that reopening an ended game still shows its result. Read literally, 'navigates to rematchGameId' would redirect on the first snapshot of an old game that already had a rematch, so its result could never be seen. The task should require navigation only when rematchGameId changes during the session (or state otherwise) and add a test for it. The 'counts once in results' part of AC-21 and the 'at most one new game' part of AC-23 are server guarantees that these component tests cannot prove.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t22-result-screen-and-rematch.md:27 — "An accepted rematch navigates to `rematchGameId`."; docs/features/game-play/contracts/events.md:91 — "set once a rematch started; both clients navigate to it (AC-22)"; docs/features/game-play/PRD.md AC-21 — "**When** either player opens that game later **Then** they see the same single result and end reason, and the game counts once in the players' results"
```

**Verifier reasons.**

- `verify:T22` — confirmed: No DoD item covers a reopened ended game (only test-plan.md has that AC-21 Cmp row), and rematchGameId is permanently non-null once a rematch started (events.md:91), so literal 'navigate to rematchGameId' would redirect away from the old result.

#### T22-F6 · dod-not-verifiable · medium

**Claim.** AC-22b and the sequence diagram require both players to be told when an accepted rematch is refused because a player already has an active game. The contract delivers game.player_has_active_game only in the acting player's ack, and the server pushes are only game:snapshot and game:presence, neither of which carries an error. No test can prove that the offerer sees the message. The task should narrow the claim to the acting player, or the contract needs a change first.

**Evidence (verbatim).**

```text
packages/contracts/src/index.ts — "export interface ServerToClientEvents { 'game:snapshot': (snapshot: GameSnapshot) => void; 'game:presence': (push: PresencePush) => void; }"; docs/features/game-play/sad.md `Rematch accepted` — "S-->>UI: no new game - already have an active game" / "S-->>UO: no new game - already have an active game"; docs/features/game-play/tasks/t22-result-screen-and-rematch.md:39 — "`game.player_has_active_game` shows its message."
```

**Verifier reasons.**

- `verify:T22` — confirmed: sad.md 'Rematch accepted' tells both players of the active-game refusal, but events.md and contracts give the error only in the acting player's ack, and the pushes (snapshot, presence) carry no error and nothing is written, so the offerer cannot be informed.

### T23

#### T23-F1 · architecture · high

**Claim.** T23 says to keep the suite out of `make test`, but its files_hint touches neither test runner config. Jest already collects any `*.spec.ts` or `*.test.ts` under apps/server/test/, which includes apps/server/test/e2e/. T18 adds a Vitest `test` script in apps/web that `make test` runs, and with no exclude for e2e/ it would likely also pick up Playwright specs in apps/web/e2e/. The Vitest default include/exclude was not checked against docs (Context7 was not available), and Vitest is not installed yet. T23 also never says what goes into apps/server/test/e2e/. Fix: add an explicit e2e exclude to apps/web/vitest.config.ts (and to apps/server/jest.config.ts if the server folder stays), or drop that folder.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t23-e2e-scripted-games.md:48 — "Keep it out of `make test`."; t23:36 — "**Files:** `apps/web/e2e/`, `apps/server/test/e2e/`, `apps/web/playwright.config.ts`, `apps/web/package.json`, `Makefile`, `pnpm-lock.yaml`"; apps/server/jest.config.ts:5-6 — "roots: ['<rootDir>/src', '<rootDir>/test']," / "testRegex: '.*\\.(spec|test)\\.ts$',"; docs/features/game-play/tasks/t18-use-game-composable.md:24 — "A `test` script in `apps/web`, so `make test` (`pnpm -r test`) runs it."
```

**Verifier reasons.**

- `verify:T23` — confirmed: Quotes check out, Jest roots and testRegex would collect specs in apps/server/test/e2e/, and neither runner config is in T23's files; naming specs e.g. \*.e2e.ts via playwright testMatch would also avoid it, so 'high' is generous (Vitest defaults not checked against docs).

#### T23-F2 · dependency-graph · high

**Claim.** T23 needs two browser sessions that each have their own dev identity, but no dependency says how a browser presents it (cookie, handshake auth or header). T13 leaves the mechanism open, T18 connects without any identity, and the contract forbids a client-chosen identity. Playwright cannot be written against this until it is fixed, and fixing it may need changes to the gateway or useGame, which are outside T23's files_hint. No task read also mentions CORS or credentials between the web and server origins. Fix: name the mechanism in T13 (for example, a dev cookie set with context.addCookies) and the matching client and server settings in T14 and T18.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t23-e2e-scripted-games.md:24 — "each with its own dev identity (T13 adapter)"; docs/features/game-play/tasks/t13-current-person-adapters.md:25 — "resolves the player id the local session presents;"; docs/features/game-play/tasks/t18-use-game-composable.md:27 — "connect and `game:join`; state comes from `game:snapshot`;" (no identity is mentioned); docs/features/game-play/contracts/events.md:36 — "The handshake carries **no** game data and no client-chosen identity."
```

**Verifier reasons.**

- `verify:T23` — confirmed: No task, ADR or SAD names how a browser presents the dev identity, T18 (deps only T2, T24) sends none, and no CORS or credentials setting is mentioned anywhere in the tasks, SAD or ADRs.

#### T23-F3 · dependency-graph · medium

**Claim.** Pairs come from the T17 CLI, which reads nicknames from the 'allowlist mapping'. The only task that defines that mapping and its config variables is T13-CF, which is deferred and is not in any deps. The e2e harness therefore does not know what to pass as \<white> and \<black>, or which player id each session's dev identity must match. Fix: define a dev player mapping (format and variable names) in T13 or T17.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t17-module-wiring-and-pairing-cli.md:27 — "reads nicknames from the allowlist mapping;"; docs/features/game-play/tasks/deferred/cf-access-adapter.md:29 — "maps the email to a player id through an allowlist mapping (config variable names in `.env.example`)."; same file:10 — status: "deferred"
```

**Verifier reasons.**

- `verify:T23` — confirmed: T17 and sad.md:169 only say the CLI reads an allowlist mapping; only the deferred T13-CF describes that mapping and its variables (for email to player id), and no active task fixes its format or player ids.

#### T23-F4 · deps-tools · medium

**Claim.** The harness must start, stop and restart the server itself, but the server package has only a watch-mode `dev` script. There is no build or start script, T23 names none, and apps/server/package.json is not in its files_hint. A watcher is a poor target for the restart scenario. Fix: name a non-watch start command (and add apps/server/package.json to T23), or state that the harness runs `nest start` through `pnpm exec`.

**Evidence (verbatim).**

```text
apps/server/package.json:5 — "\"dev\": \"nest start --watch\"," (the scripts block has dev, test, db:generate, db:migrate, arch and typecheck only; no start or build); docs/features/game-play/tasks/t23-e2e-scripted-games.md:25 — "the suite starts the server and web itself (not `make dev`), so the restart scenario can stop and start the server mid-game."
```

**Verifier reasons.**

- `verify:T23` — confirmed: apps/server/package.json has no start or build script and no dependency task promises one; the harness could run `pnpm exec nest start`, so this is a small gap rather than a blocker.

#### T23-F5 · deps-tools · medium

**Claim.** `make e2e` must point migrate, the server, the pairing CLI and the database assertions at chessboost_e2e, but T23 names no variable or way to derive that URL, and .env.example is not in its files. T8 loads .env only for the server `test` script, and main.ts reads process.env directly, so T23 also does not say how the server it starts gets its environment. Fix: name a variable such as E2E_DATABASE_URL (or a derivation rule) and the env-loading method, and add .env.example to the files if needed.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t23-e2e-scripted-games.md:26 — "recreates `chessboost_e2e` (drop, create, migrate)"; .env.example:5-7 — "DATABASE_URL=" / "SERVER_PORT=" / "NUXT_PUBLIC_WS_URL=" (no e2e database variable); apps/server/src/main.ts:6 — "const port = Number(process.env.SERVER_PORT ?? 3000);"
```

**Verifier reasons.**

- `verify:T23` — confirmed: T23 names no variable or derivation for the chessboost_e2e URL and no env-loading method for the processes it starts; .env.example has no e2e entry and T8 covers only the server test script.

#### T23-F6 · dod-not-verifiable · medium

**Claim.** The Notes say an agent loop proves that the suite compiles, but no existing or planned make target type-checks it. The server tsconfig includes only src (so not test/e2e), and the Nuxt app tsconfig behind `nuxi typecheck` does not cover apps/web/e2e/ or playwright.config.ts. T24 does not add them. A green `make typecheck` therefore proves nothing about the suite. Fix: add an e2e tsconfig to the typecheck script, or name a compile check such as `playwright test --list` behind a make target.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t23-e2e-scripted-games.md:49 — "the agent proves `make lint` / `make typecheck` and that the suite compiles"; apps/server/tsconfig.json:14 — "\"include\": [\"src\"]"; apps/web/.nuxt/tsconfig.app.json:161 (generated) — "\"../app/**/*\"," (no e2e/ entry in any .nuxt tsconfig include)
```

**Verifier reasons.**

- `verify:T23` — confirmed: The server tsconfig includes only src, no Nuxt tsconfig includes apps/web/e2e/ or playwright.config.ts, T24 adds no such coverage, and no target proves 'the suite compiles'.

### T24

#### T24-F2 · dod-not-verifiable · low

**Claim.** 'make lint is green' depends on a manual step outside the make target. The web eslint config needs the generated .nuxt/eslint.config.mjs, and .nuxt/ is gitignored. `make lint` is specified as only `pnpm -r lint`, and the task does not say the web lint script or an install hook runs `nuxi prepare`. apps/web has no prepare or postinstall script, so on a fresh clone `make lint` would be expected to fail until someone runs it by hand.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t24-lint-and-repo-typecheck.md:24 — "Run `nuxi prepare` before the first lint — it generates `.nuxt/eslint.config.mjs`."; docs/features/game-play/tasks/t24-lint-and-repo-typecheck.md:25 — "`make lint` runs `pnpm -r lint`"; .gitignore:21 — ".nuxt/"; apps/web/package.json:5-8 — ""scripts": { "dev": "nuxt dev", "build": "nuxt build" }" (no prepare or postinstall)
```

**Verifier reasons.**

- `verify:T24` — confirmed: Verified: task lines 24-25 make nuxi prepare a separate step while `make lint` is only `pnpm -r lint`, .nuxt/ is gitignored, and no prepare/postinstall hook exists in the manifests, Makefile or .devcontainer, so a fresh-clone `make lint` is not self-contained (low: the task names the step, the DoD stays reachable, and a hook in apps/web/package.json, already in files_hint, would fix it).

## 3. Files-touched overlap

`tracker.md`, `tasks.json` and the task's own `.md` were excluded from `files_touched`. Cell = number of shared files, blank = 0.

| | T3 | T4 | T5 | T6 | T7 | T8 | T9 | T10 | T11 | T12 | T13 | T14 | T15 | T16 | T17 | T18 | T19 | T20 | T21 | T22 | T23 | T24 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **T3** | — |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| **T4** |  | — |  |  | 2 | 1 |  |  | 2 |  |  | 2 |  |  | 1 | 1 |  |  |  |  | 1 | 2 |
| **T5** |  |  | — | 2 |  |  |  |  |  |  |  |  |  | 2 |  |  |  |  |  |  |  |  |
| **T6** |  |  | 2 | — |  |  |  |  |  |  |  |  |  | 2 |  |  |  |  |  |  |  |  |
| **T7** |  | 2 |  |  | — | 1 |  |  | 2 |  |  | 2 |  |  | 1 | 1 |  |  |  |  | 1 | 2 |
| **T8** |  | 1 |  |  | 1 | — | 2 |  | 1 |  |  | 1 |  | 2 | 1 |  |  |  |  |  | 1 | 2 |
| **T9** |  |  |  |  |  | 2 | — | 1 | 2 |  |  |  | 1 | 4 | 1 |  |  |  |  |  |  |  |
| **T10** |  |  |  |  |  |  | 1 | — |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| **T11** |  | 2 |  |  | 2 | 1 | 2 |  | — |  |  | 2 | 1 | 2 | 2 | 1 |  |  |  |  | 1 | 2 |
| **T12** |  |  |  |  |  |  |  |  |  | — |  |  |  |  |  |  |  |  |  |  |  |  |
| **T13** |  |  |  |  |  |  |  |  |  |  | — |  |  |  |  |  |  |  |  |  |  |  |
| **T14** |  | 2 |  |  | 2 | 1 |  |  | 2 |  |  | — | 3 | 3 | 1 | 1 |  |  |  |  | 1 | 2 |
| **T15** |  |  |  |  |  |  | 1 |  | 1 |  |  | 3 | — | 4 | 1 |  |  |  |  |  |  |  |
| **T16** |  |  | 2 | 2 |  | 2 | 4 |  | 2 |  |  | 3 | 4 | — | 1 |  |  |  |  |  |  |  |
| **T17** |  | 1 |  |  | 1 | 1 | 1 |  | 2 |  |  | 1 | 1 | 1 | — |  |  |  |  |  |  | 1 |
| **T18** |  | 1 |  |  | 1 |  |  |  | 1 |  |  | 1 |  |  |  | — | 1 |  | 1 | 1 | 2 | 3 |
| **T19** |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | 1 | — | 2 | 5 | 5 |  |  |
| **T20** |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | 2 | — | 2 | 2 |  |  |
| **T21** |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | 1 | 5 | 2 | — | 5 |  |  |
| **T22** |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | 1 | 5 | 2 | 5 | — |  |  |
| **T23** |  | 1 |  |  | 1 | 1 |  |  | 1 |  |  | 1 |  |  |  | 2 |  |  |  |  | — | 3 |
| **T24** |  | 2 |  |  | 2 | 2 |  |  | 2 |  |  | 2 |  |  | 1 | 3 |  |  |  |  | 3 | — |

### Shared files per pair

| Pair | Count | Shared files |
|---|---:|---|
| T4 – T7 | 2 | `apps/server/package.json`, `pnpm-lock.yaml` |
| T4 – T8 | 1 | `apps/server/package.json` |
| T4 – T11 | 2 | `apps/server/package.json`, `pnpm-lock.yaml` |
| T4 – T14 | 2 | `apps/server/package.json`, `pnpm-lock.yaml` |
| T4 – T17 | 1 | `apps/server/package.json` |
| T4 – T18 | 1 | `pnpm-lock.yaml` |
| T4 – T23 | 1 | `pnpm-lock.yaml` |
| T4 – T24 | 2 | `apps/server/package.json`, `pnpm-lock.yaml` |
| T5 – T6 | 2 | `apps/server/src/game/domain/game.ts`, `apps/server/src/game/domain/errors.ts` |
| T5 – T16 | 2 | `apps/server/src/game/domain/game.ts`, `apps/server/src/game/domain/errors.ts` |
| T6 – T16 | 2 | `apps/server/src/game/domain/game.ts`, `apps/server/src/game/domain/errors.ts` |
| T7 – T8 | 1 | `apps/server/package.json` |
| T7 – T11 | 2 | `apps/server/package.json`, `pnpm-lock.yaml` |
| T7 – T14 | 2 | `apps/server/package.json`, `pnpm-lock.yaml` |
| T7 – T17 | 1 | `apps/server/package.json` |
| T7 – T18 | 1 | `pnpm-lock.yaml` |
| T7 – T23 | 1 | `pnpm-lock.yaml` |
| T7 – T24 | 2 | `apps/server/package.json`, `pnpm-lock.yaml` |
| T8 – T9 | 2 | `apps/server/src/game/domain/ports/game-repository.ts`, `apps/server/src/game/infrastructure/drizzle-game-repository.ts` |
| T8 – T11 | 1 | `apps/server/package.json` |
| T8 – T14 | 1 | `apps/server/package.json` |
| T8 – T16 | 2 | `apps/server/src/game/domain/ports/game-repository.ts`, `apps/server/src/game/infrastructure/drizzle-game-repository.ts` |
| T8 – T17 | 1 | `apps/server/package.json` |
| T8 – T23 | 1 | `Makefile` |
| T8 – T24 | 2 | `Makefile`, `apps/server/package.json` |
| T9 – T10 | 1 | `apps/server/src/game/application/command-queue/` |
| T9 – T11 | 2 | `apps/server/src/shared/events/`, `apps/server/test/` |
| T9 – T15 | 1 | `apps/server/test/` |
| T9 – T16 | 4 | `apps/server/src/game/application/get-snapshot.ts`, `apps/server/src/game/domain/ports/game-repository.ts`, `apps/server/src/game/infrastructure/drizzle-game-repository.ts`, `apps/server/test/` |
| T9 – T17 | 1 | `apps/server/test/` |
| T11 – T14 | 2 | `apps/server/package.json`, `pnpm-lock.yaml` |
| T11 – T15 | 1 | `apps/server/test/` |
| T11 – T16 | 2 | `apps/server/src/game/application/create-game-from-pairing.ts`, `apps/server/test/` |
| T11 – T17 | 2 | `apps/server/package.json`, `apps/server/test/` |
| T11 – T18 | 1 | `pnpm-lock.yaml` |
| T11 – T23 | 1 | `pnpm-lock.yaml` |
| T11 – T24 | 2 | `apps/server/package.json`, `pnpm-lock.yaml` |
| T14 – T15 | 3 | `apps/server/src/game/presentation/game.gateway.ts`, `apps/server/src/game/presentation/dto/`, `apps/server/src/game/presentation/error-mapping.ts` |
| T14 – T16 | 3 | `apps/server/src/game/presentation/game.gateway.ts`, `apps/server/src/game/presentation/dto/`, `apps/server/src/game/presentation/error-mapping.ts` |
| T14 – T17 | 1 | `apps/server/package.json` |
| T14 – T18 | 1 | `pnpm-lock.yaml` |
| T14 – T23 | 1 | `pnpm-lock.yaml` |
| T14 – T24 | 2 | `apps/server/package.json`, `pnpm-lock.yaml` |
| T15 – T16 | 4 | `apps/server/src/game/presentation/game.gateway.ts`, `apps/server/src/game/presentation/dto/`, `apps/server/src/game/presentation/error-mapping.ts`, `apps/server/test/` |
| T15 – T17 | 1 | `apps/server/test/` |
| T16 – T17 | 1 | `apps/server/test/` |
| T17 – T24 | 1 | `apps/server/package.json` |
| T18 – T19 | 1 | `apps/web/app/composables/useGame.ts` |
| T18 – T21 | 1 | `apps/web/app/composables/useGame.ts` |
| T18 – T22 | 1 | `apps/web/app/composables/useGame.ts` |
| T18 – T23 | 2 | `apps/web/package.json`, `pnpm-lock.yaml` |
| T18 – T24 | 3 | `apps/web/nuxt.config.ts`, `apps/web/package.json`, `pnpm-lock.yaml` |
| T19 – T20 | 2 | `apps/web/app/pages/game/[id].vue`, `apps/web/app/components/game/GameScreen.vue` |
| T19 – T21 | 5 | `apps/web/app/pages/game/[id].vue`, `apps/web/app/lib/snapshot-to-view.ts`, `apps/web/app/types/game.ts`, `apps/web/app/components/game/GameScreen.vue`, `apps/web/app/composables/useGame.ts` |
| T19 – T22 | 5 | `apps/web/app/pages/game/[id].vue`, `apps/web/app/lib/snapshot-to-view.ts`, `apps/web/app/types/game.ts`, `apps/web/app/components/game/GameScreen.vue`, `apps/web/app/composables/useGame.ts` |
| T20 – T21 | 2 | `apps/web/app/components/game/GameScreen.vue`, `apps/web/app/pages/game/[id].vue` |
| T20 – T22 | 2 | `apps/web/app/components/game/GameScreen.vue`, `apps/web/app/pages/game/[id].vue` |
| T21 – T22 | 5 | `apps/web/app/components/game/GameScreen.vue`, `apps/web/app/pages/game/[id].vue`, `apps/web/app/types/game.ts`, `apps/web/app/lib/snapshot-to-view.ts`, `apps/web/app/composables/useGame.ts` |
| T23 – T24 | 3 | `apps/web/package.json`, `Makefile`, `pnpm-lock.yaml` |

### Parallel-safe groups

Tasks in a group share zero files. That does not mean they can run before their deps: pairs that `tasks.json` still orders are listed for each group ("via" = transitive).

| Group | Tasks | Pairs still ordered by deps |
|---|---|---|
| 1 | T3, T4, T5, T9, T12, T13, T19 | T3 → T5; T3 → T9 (via T8); T4 → T5; T4 → T9 (via T8); T5 → T9 (via T8) |
| 2 | T6, T7, T10, T15, T20 | T6 → T10 (via T9); T6 → T15 (via T14); T7 → T10 (via T9); T7 → T15 (via T14) |
| 3 | T8, T18 | none |
| 4 | T11, T21 | none |
| 5 | T14, T22 | none |
| 6 | T16, T23 | T16 → T23 (via T17) |
| 7 | T17 | single task |
| 8 | T24 | single task |

Limit of the method: files were compared as exact path strings, so a directory entry does not match a file or subfolder inside it. Pairs within a group where that hides a possible overlap:

- Group 1, T4 – T9: `apps/server/test/chess-js-rules.spec.ts` / `apps/server/test/`
- Group 1, T5 – T9: `apps/server/test/game/game.spec.ts` / `apps/server/test/`; `apps/server/test/game/material.spec.ts` / `apps/server/test/`
- Group 1, T9 – T12: `apps/server/test/` / `apps/server/test/presence-registry.spec.ts`
- Group 1, T9 – T13: `apps/server/test/` / `apps/server/test/dev-current-person.spec.ts`
- Group 2, T6 – T15: `apps/server/test/game/game-offers.spec.ts` / `apps/server/test/`
- Group 2, T10 – T15: `apps/server/test/timer-service.spec.ts` / `apps/server/test/`
- Group 6, T16 – T23: `apps/server/test/` / `apps/server/test/e2e/`

## 4. Filtered out by verification

7 rejected findings.

### T4-F2 · architecture · low

**Claim.** ADR-0005 says the domain owns the repetition key, and the SAD lists it under domain/. T4's 'What' has the port return it, with chess-js-rules.ts as the only implementation file, and files_hint has no domain definition of the key. This is not a dependency-cruiser violation, since the port can live in domain and the adapter can compute the key, which needs legal en passant detection. The task does not say which side owns the field 1-4 rule, so it can end up defined only in infrastructure. Suggested fix: state that the key's type and meaning are declared in domain (in the port file or its own file) and that the adapter only fills it in.

**Evidence (verbatim).**

```text
docs/features/game-play/adr/0005-chess-js-behind-chess-rules-port.md:40 — "The domain owns: game-end precedence (...), ..., the repetition key (game-play ADR-0003 (b)), clocks and offers."; docs/features/game-play/sad.md:176 — "TimeControl, EndReason, repetition key; ports: ChessRules, GameRepository,"; docs/features/game-play/tasks/t04-chess-rules-port.md:23 — "Returns legal / illegal and, for a legal move: the new FEN, check, checkmate, stalemate, the half-move clock and the repetition key."; t04-chess-rules-port.md:25 — "Repetition key = FEN fields 1–4."
```

**Verifier reasons.**

- `verify:T4` — rejected: T4 already puts the port that returns the repetition key in domain/ports/chess-rules.ts (lines 7, 23, 27), so its type is declared in domain, and the adapter has to compute it because legal en passant detection needs chess.js, which domain may not import; the quotes are accurate but there is no readiness gap.
- `tiebreak1:T4` — rejected: The quotes are accurate, but there is no real gap: T4:23 puts the repetition key in the result of the domain/ports ChessRules port, so domain has to declare it (domain-only-own-domain bars importing it from infrastructure), while T4:25 and ADR-0003 (b) define its meaning and the adapter DoD test (T4:35) places the legality-dependent computation in the adapter. ADR-0005:40 'domain owns' contrasts with using chess.js's own game-end decisions, which T5 keeps in the domain.

### T5-F2 · dod-not-verifiable · low

**Claim.** The DoD requires one or more unit tests per AC but lists none for AC-06 or AC-28, although both are in the task's acs. Their player-visible outcomes (board seen from the player's own colour, opponent sees the clock running) cannot be proven by a domain unit test, and the task does not say which domain part to assert: initial clocks and fixed colours and time control for AC-06, Timeout through checkTime for AC-28.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t05-game-aggregate-core.md:39 — "- [ ] Unit tests, one or more per AC:" (the sub-list that follows has no AC-06 or AC-28 entry) | t05-game-aggregate-core.md:6 — "acs: [\"AC-01\", \"AC-02\", \"AC-03\", \"AC-06\", ... \"AC-28\", ...]" | docs/features/game-play/PRD.md AC-06 — "each player sees the board from their own colour, both clocks set to that time control's base time, and the opponent's nickname"
```

**Verifier reasons.**

- `verify:T5` — rejected: The t05 DoD sub-list does omit AC-06 and AC-28, but test-plan.md:54 and :139 assign both unit tests to T5 with the domain assertion spelled out (both clocks at base time, control and colours cannot change; Timeout when the clock runs out regardless of presence), and test-plan.md:13 says those task ids are where implement-tasks writes each test.
- `tiebreak1:T5` — rejected: The DoD sub-list (t05:39) does omit AC-06 and AC-28, but the domain assertions are defined and assigned to T5: test-plan.md:54 (both clocks at base time; control and colours cannot change) and :139 (Timeout when the clock runs out, regardless of presence), and the test plan says its Task column is where each test is written. The player-visible parts are assigned to T19 (test-plan.md:57) and T23 (:140), so only a small editorial gap in the task file remains, not an unverifiable DoD.

### T7-F3 · dod-not-verifiable · medium

**Claim.** No sanctioned command provides the preconditions for "make migrate succeeds on an empty database". The only target that starts Postgres is `make dev`, which then runs the dev servers in the foreground. No target starts only the database, creates a fresh one or resets it, the compose volume `pgdata` persists between runs, and CLAUDE.md forbids calling docker compose directly. No dependency of T7 adds such a target.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t07-drizzle-schema-and-generated-migration.md:37 — "- [ ] `make migrate` succeeds on an empty database, and a second run is a no-op."; Makefile:1 — ".PHONY: dev test db-generate migrate arch typecheck"; Makefile:4-5 — "docker compose up -d --wait postgres\n\tpnpm -r --parallel dev"
```

**Verifier reasons.**

- `verify:T7` — rejected: Overstated: `make dev` (Makefile:4) starts Postgres detached with --wait, so it stays usable for `make migrate`, and with no migration ever generated (migrations/ holds only .gitkeep) a normal dev volume gives the empty database; only a reset target for repeat runs is missing (actual volume contents not checked).
- `tiebreak1:T7` — rejected: The Makefile quotes are accurate, but the DoD is provable with sanctioned commands: `make dev` starts Postgres detached and healthy (`up -d --wait`), so `make migrate` can run twice from another terminal, and the database has no schema yet (migrations/ holds only .gitkeep, a fresh pgdata volume is empty); the only real gap is the missing reset target for re-testing on an already migrated volume.

### T10-F2 · dependency-graph · low

**Claim.** CheckTime is a system command with no person and no commandId. The only pipeline T10's dep T9 promises is player-shaped (player authorization, idempotency by commandId), and T9 names just an 'arm hook' for T10. T10 will probably have to add a system-command entry, with save, broadcast and GameEnded publication, in application/command-queue/, which its files_hint omits.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t09-command-pipeline.md:25 — "- authorize: the person is one of the two players. A missing game and someone else's game return the same `game.not_found` (AC-04);"; t09-command-pipeline.md:26 — "- idempotency by `commandId`;"; docs/features/game-play/tasks/t10-timer-service.md:24 — "- `CheckTime` runs through the game queue."
```

**Verifier reasons.**

- `verify:T10` — rejected: The predicted gap does not follow: T9's GameCommandQueue is a generic per-gameId chain (t09 What; ADR-0003 (a) puts timeout and abort in that queue), so T10's own check-time.ts can enqueue there and use the repository, GameBroadcaster and EventPublisher ports, with no demonstrated need to edit command-queue/.
- `tiebreak1:T10` — rejected: The quotes exist, but T9 lists the generic `GameCommandQueue` (one ordered chain per gameId, t09:23) separately from the player-only pipeline steps (t09:24-28) and also delivers the save, `GameBroadcaster` and `EventPublisher` pieces that T10's `check-time.ts` can reuse through the queue; nothing shows T10 must edit `application/command-queue/`, and `files_hint` is only a hint.

### T16-F1 · dependency-graph · medium

**Claim.** T16 must run after T15, because both edit game.gateway.ts, but T15 is not in T16's deps (in the task file or in tasks.json). A scheduler that reads deps only could run T15 and T16 in parallel once T11 and T14 are done. Add T15 to deps, and add the T15 to T16 edge in the epic DAG.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t16-rematch-slice.md:5 — "deps: ["T11", "T14"]"; t16-rematch-slice.md:48 — "Runs after T15 in the `game.gateway.ts` lane."; docs/features/game-play/tasks/_epic.md:122 — "`game/presentation/game.gateway.ts`: T14 → T15 → T16."
```

**Verifier reasons.**

- `verify:T16` — rejected: The quotes are accurate, but implement-tasks does not schedule on deps alone: it adds a synthetic dep between tasks with overlapping files_hint (SKILL.md:45, workflow-exec.md:42). T15 and T16 both list game.gateway.ts, and _epic.md:122 and T16:48 record the order; lanes are deliberately kept out of deps (T22 likewise omits T21).
- `tiebreak1:T16` — rejected: The quotes are accurate and deps omit T15, but the order is already enforced: both tasks list game.gateway.ts in files_hint, which sdlc:implement-tasks (4.10.4, workflow-exec.md:42) turns into a synthetic dep so they never run in parallel; _epic.md:122 and T16's note record T15 before T16, and lanes are deliberately kept apart from deps (T22's deps also omit T21).

### T23-F7 · architecture · low

**Claim.** Accepted ADR-0008 says the dev adapter is disabled outside `make dev`, while T23 runs that adapter in a harness that is explicitly not `make dev`. T13 only refuses NODE_ENV=production, so it may work in practice, but an implementation that follows the ADR literally would block the suite. Fix: state the gating condition (not production) in T13 or T23, or clarify the ADR's consequence line.

**Evidence (verbatim).**

```text
docs/features/game-play/adr/0008-cloudflare-access-identity-until-auth-feature.md:53 — "Local development uses a dev-only adapter, disabled outside `make dev`."; docs/features/game-play/tasks/t23-e2e-scripted-games.md:25 — "the suite starts the server and web itself (not `make dev`)"
```

**Verifier reasons.**

- `verify:T23` — rejected: The gating condition the fix asks for is already in T13 (refuses only NODE_ENV=production, with a DoD test), and test-plan.md:26 says e2e uses the dev adapter; the ADR's 'outside make dev' is loose wording for local development, so the suite is not blocked.
- `tiebreak1:T23` — rejected: The quotes are accurate (ADR-0008:53, T23:25), but this is no T23 gap: T13, a transitive dep, already states the gate (What: "refuses to bind in production"; DoD: throws on NODE_ENV=production), T23:24 and test-plan.md:26 explicitly run e2e through that adapter, so the proposed fix already exists; only the ADR's and test-plan.md:201's looser wording remains, which is editorial.

### T24-F1 · dod-not-verifiable · medium

**Claim.** 'make lint is green' is unlikely to be reachable for the server with the config as described. The task requires type-aware lint with projectService: true, but apps/server/tsconfig.json includes only src and sets types to node only. The test specs and jest.config.ts are outside every project, and the specs use jest globals. A plain `eslint .` would therefore be expected to report project-service errors or unresolved-type errors on them. The task names no tsconfig change (apps/server/tsconfig.json or a tsconfig.eslint.json is not in files_hint) and does not limit lint to src. This comes from known typescript-eslint behaviour; I did not run it or check it against current docs.

**Evidence (verbatim).**

```text
docs/features/game-play/tasks/t24-lint-and-repo-typecheck.md:23 — "type-aware (`parserOptions.projectService: true`), `recommendedTypeChecked`"; apps/server/tsconfig.json:12 — ""types": ["node"]"; apps/server/tsconfig.json:14 — ""include": ["src"]"; apps/server/test/app.module.spec.ts:5 — "describe('AppModule', () => {"
```

**Verifier reasons.**

- `verify:T24` — rejected: The quotes hold (apps/server/tsconfig.json includes only src; the specs and jest.config.ts are outside it), but 'unlikely to be reachable' does not follow: the task prescribes neither `eslint .` nor linting of tests, and the implementer owns eslint.config.mjs and the lint script, so they can scope lint to src or set up those files there (e.g. allowDefaultProject; typescript-eslint behaviour from memory, not run or checked against docs) without disabling rules. This is a detail left to the implementer, not a blocker.
- `tiebreak1:T24` — rejected: The quotes are accurate (tsconfig includes only src with types [node]; test/\*.spec.ts and jest.config.ts fall outside it), but that does not make 'make lint is green' unreachable: the task leaves the lint script and eslint.config.mjs to the implementer (both in files_hint), who can scope lint to src or configure projects/overrides for out-of-project files, and files_hint does not forbid adding a tsconfig. This is ordinary setup work, not an unverifiable DoD; I did not run ESLint or check typescript-eslint docs.

### Unresolved findings

None.

## 5. Run stats

| Stage | Agents |
|---|---:|
| discover | 1 |
| audit | 22 |
| verify | 20 |
| tiebreak | 7 |
| report | 1 |
| **Total** | **51** (cap 70) |

Output tokens through Stage 2: 323551. This includes the orchestrating session's turn; Stage 3 is not counted, and input tokens are not available to the workflow.
