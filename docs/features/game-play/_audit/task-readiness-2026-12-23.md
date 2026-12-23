# Task readiness audit — game-play (2026-12-23)

Audited tasks: T3, T4, T5, T6, T7, T8, T9, T10, T11, T12, T13, T14, T15, T16, T17, T18, T19, T20, T21, T22, T23, T24.

## 1. Summary

| Task | deps-tools | dod-not-verifiable | architecture | dependency-graph | high | medium | low | Total | Audit |
|---|---|---|---|---|---|---|---|---|---|
| T3 | 1 | 1 | 0 | 0 | 0 | 1 | 1 | 2 | ok |
| T4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | ok |
| T5 | 0 | 1 | 1 | 0 | 0 | 0 | 2 | 2 | ok |
| T6 | 0 | 0 | 1 | 0 | 0 | 0 | 1 | 1 | ok |
| T7 | 0 | 2 | 0 | 0 | 0 | 1 | 1 | 2 | ok |
| T8 | 0 | 1 | 1 | 1 | 0 | 3 | 0 | 3 | ok |
| T9 | 0 | 1 | 2 | 0 | 0 | 3 | 0 | 3 | ok |
| T10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | ok |
| T11 | 0 | 1 | 1 | 0 | 0 | 2 | 0 | 2 | ok |
| T12 | 0 | 1 | 0 | 0 | 0 | 0 | 1 | 1 | ok |
| T13 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | ok |
| T14 | 1 | 0 | 0 | 0 | 0 | 1 | 0 | 1 | ok |
| T15 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | ok |
| T16 | 0 | 0 | 4 | 1 | 0 | 3 | 2 | 5 | ok |
| T17 | 1 | 3 | 2 | 0 | 2 | 3 | 1 | 6 | ok |
| T18 | 0 | 0 | 2 | 0 | 0 | 1 | 1 | 2 | ok |
| T19 | 0 | 0 | 2 | 1 | 0 | 2 | 1 | 3 | ok |
| T20 | 1 | 0 | 0 | 2 | 0 | 1 | 2 | 3 | ok |
| T21 | 0 | 0 | 0 | 2 | 0 | 1 | 1 | 2 | ok |
| T22 | 0 | 2 | 0 | 0 | 0 | 2 | 0 | 2 | ok |
| T23 | 2 | 2 | 0 | 2 | 1 | 2 | 3 | 6 | ok |
| T24 | 2 | 0 | 0 | 0 | 0 | 1 | 1 | 2 | ok |
| **Total** | 8 | 15 | 16 | 9 | 3 | 27 | 18 | 48 | 0 failed |

No task audit failed. No findings: T4, T10, T13, T15.
High severity: T17-F1, T17-F2, T23-F1.

Severities are the auditor's. The verifier or tie-break agent thought the severity should be lower for T8-F1, T21-F1 and T22-F1; see their reasons in section 2.

## 2. Confirmed findings

Evidence is quoted as the auditor recorded it. Where a verifier corrected a line number, the correction is in the reason, not in the evidence.

### T3

#### T3-F1

- **Category:** dod-not-verifiable
- **Severity:** medium
- **Claim:** The `applyHalfMove` bullet says to subtract elapsed time after every half-move, the first one included. This contradicts AC-33, ADR-0004 and the data model: before a side's own first half-move its main clock does not run, so only the increment should apply. The AC-07 DoD item (3:02 after the first half-move) does not require the fake time to advance before that move. A test with no elapsed time therefore passes both the right and the wrong implementation, and the DoD does not prove AC-07/AC-33 for `applyHalfMove`. Fix: subtract elapsed time only after the side's first half-move, and make the AC-07 test advance the fake clock (for example by 5 s) and still expect 3:02.
- **Evidence:**

~~~text
docs/features/game-play/tasks/t03-clock-spike.md:26 — "`applyHalfMove(at)`: subtract the elapsed time and add the increment after every half-move, the first one included."; docs/features/game-play/tasks/t03-clock-spike.md:36 — "3+2 shows 3:02 after the first half-move (AC-07);"; docs/features/game-play/adr/0004-deadline-clock-with-per-game-timer-rearmed-on-boot.md:40 — "Before a side's first half-move the deadline is the abort window (20 s Blitz, 60 s Rapid — AC-32), and the main clock does not run (AC-33)."
~~~

- **Verifier reasons:**
  - `verify:T3` — confirmed: t03:26 subtracts elapsed time on the first half-move too, against PRD AC-33, ADR-0004:40 and data-model.md:103; the AC-07 item (t03:36) requires no time advance and the AC-33 item (t03:38) need not call applyHalfMove, and T1/T24 resolve neither (a search also surfaced the 12-22 audit's earlier verdict; this one rests on the primary sources).

#### T3-F2

- **Category:** deps-tools
- **Severity:** low
- **Claim:** The task names no location for the unit tests. A spec placed next to the code in src/game/domain/clock/ would be included by `tsc --noEmit` while only `node` global types are loaded, so `describe`/`it`/`expect` would not resolve and `make typecheck` would fail. The `jest` types override applies only to the ts-jest transform. Putting the specs in apps/server/test/ (the documented convention) avoids this, and the task should say so. This is inferred from the config; typecheck was not run.
- **Evidence:**

~~~text
docs/features/game-play/tasks/t03-clock-spike.md:31 — "**Files:** `apps/server/src/game/domain/clock/`, `apps/server/src/game/domain/ports/time-source.ts`, `apps/server/src/game/infrastructure/system-time-source.ts`" (no test path); apps/server/tsconfig.json:12 — ""types": ["node"]"; apps/server/tsconfig.json:14 — ""include": ["src"]"; apps/server/jest.config.ts:9 — "'^.+\\.ts$': ['ts-jest', { tsconfig: { rootDir: '.', types: ['jest'] } }],"
~~~

- **Verifier reasons:**
  - `verify:T3` — confirmed: Neither the task nor files_hint names a test path, jest roots include src, tsconfig.json includes src with types [node] only, and T24 (todo) promises no tsconfig change; inferred without running typecheck, and low impact since ARCHITECTURE.md already points server tests to apps/server/test/.

### T4

No confirmed findings.

### T5

#### T5-F1

- **Category:** architecture
- **Severity:** low
- **Claim:** T5 lets the aggregate tests use ChessJsRules from infrastructure but does not say where the tests go, and files_hint lists no test file. A spec placed next to game.ts in src/game/domain/ that imports ../infrastructure/chess-js-rules breaks domain-only-own-domain, because `make arch` cruises all of src with no spec exclusion. The tests need to live in apps/server/test/.
- **Evidence:**

~~~text
docs/features/game-play/tasks/t05-game-aggregate-core.md:54 — "- Tests may use `ChessJsRules` (T4) as the port implementation. That is a test-only import."; apps/server/.dependency-cruiser.cjs:40-41 — "from: { path: '^src/([^/]+)/domain/' }, to: { path: '^src/', pathNot: '^src/$1/domain/' },"; apps/server/package.json:9 — "\"arch\": \"depcruise src --config .dependency-cruiser.cjs\","; ARCHITECTURE.md:84 — "- `apps/server/test/` — server tests."
~~~

- **Verifier reasons:**
  - `verify:T5` — confirmed: T5 names no test path (t05:54, files_hint lines 7 and 35), and a spec under src/game/domain/ importing ../infrastructure would violate domain-only-own-domain since `depcruise src` excludes no specs; ARCHITECTURE.md:84 does point server tests to apps/server/test/ and `make arch` would catch the mistake, so low severity is right.

#### T5-F2

- **Category:** dod-not-verifiable
- **Severity:** low
- **Claim:** T5 claims AC-06 and AC-28, but the DoD test list has no item for either, although it asks for one or more tests per AC. No listed check would show the domain part of them: clocks set to base time with fixed colours and time control at creation (AC-06), and timeout of an offline side after its first half-move (AC-28, only indirectly near the AC-08 item).
- **Evidence:**

~~~text
docs/features/game-play/tasks/t05-game-aggregate-core.md:6 — "acs: [\"AC-01\", \"AC-02\", \"AC-03\", \"AC-06\", \"AC-08\", \"AC-09\", \"AC-17\", \"AC-18\", \"AC-19\", \"AC-20\", \"AC-28\", \"AC-32\", \"AC-33\"]"; same file:39 — "- [ ] Unit tests, one or more per AC:" (items on lines 40-48 name AC-01, 02, 03, 17, 18, 19, 08/09, 32/33 and 20; AC-06 and AC-28 are absent)
~~~

- **Verifier reasons:**
  - `verify:T5` — confirmed: The enumerated DoD items (t05:40-48) and the tasks.json dod name no AC-06 or AC-28 check despite 'one or more per AC' and no T5 dep (T3, T4) covers them; AC-28's timeout is only indirectly covered by the AC-08 item.

### T6

#### T6-F1

- **Category:** architecture
- **Severity:** low
- **Claim:** T6 requires unit tests, but neither files_hint nor the Files list says where they go. A spec placed in game/domain/ that imports ChessJsRules from infrastructure/ (which T5 allows as a test-only import) would match the domain-only-own-domain rule and fail `make arch`. From tsconfig (include src, types node; tsc not run), Jest globals in a spec under src/ would likely also fail `make typecheck`. The task should name a path under apps/server/test/. ARCHITECTURE.md already sets that directory for server tests, which lowers the risk. files_hint also omits errors.ts, which will likely need the codes that What adds unless T5 creates them all.
- **Evidence:**

~~~text
docs/features/game-play/tasks/t06-game-aggregate-offers.md:32 — "**Files:** `apps/server/src/game/domain/game.ts`, `apps/server/src/game/domain/draw-offer.ts`" (no test path, no errors.ts); docs/features/game-play/tasks/t06-game-aggregate-offers.md:36 — "- [ ] Unit tests for each listed AC, including:"; docs/features/game-play/tasks/t05-game-aggregate-core.md:54 — "- Tests may use `ChessJsRules` (T4) as the port implementation. That is a test-only import."; apps/server/.dependency-cruiser.cjs:40 — "from: { path: '^src/([^/]+)/domain/' },"; apps/server/tsconfig.json:14 — "\"include\": [\"src\"]"; ARCHITECTURE.md:84 — "- `apps/server/test/` — server tests."
~~~

- **Verifier reasons:**
  - `verify:T6` — confirmed: Quotes match and T6 names no test path; a src/game/domain spec importing ChessJsRules would hit domain-only-own-domain, and Jest globals there would likely fail tsc (types [node], include src; not run); low severity, since ARCHITECTURE.md:84 points to apps/server/test/ and the errors.ts omission matters only if T5 does not create all the events.md codes.

### T7

#### T7-F1

- **Category:** dod-not-verifiable
- **Severity:** medium
- **Claim:** An agent in the project sandbox cannot prove the `make migrate` DoD item: DATABASE_URL lives only in the root .env, and the sandbox denies reading that file. T7 does not say that a person must run this step outside the sandbox. T8 records that split only for later `/goal` or Ralph conditions, and T7 comes before T8, so an autonomous loop on T7 could keep retrying. A related risk was not tested: if the planned existence check still sees .env in the sandbox, `process.loadEnvFile` in drizzle.config.ts would also make `make db-generate` fail.
- **Evidence:**

~~~text
docs/features/game-play/tasks/t07-drizzle-schema-and-generated-migration.md:38 — "`make migrate` succeeds on an empty database from a fresh shell where `DATABASE_URL` is only in the root `.env` (not exported), and a second run is a no-op."; .claude/settings.json:39-41 — "\"denyRead\": [ \"~/.ssh\", \"./.env\""; docs/features/game-play/tasks/t07-drizzle-schema-and-generated-migration.md:24 — "call Node's built-in `process.loadEnvFile('../../.env')` when that file exists"; docs/features/game-play/tasks/t08-drizzle-game-repository.md:62 — "Rule for every later `/goal` or Ralph condition: the agent proves `make test-unit`, `make lint` and `make typecheck`; a person runs `make test` (integration) and `make e2e` outside the sandbox."
~~~

- **Verifier reasons:**
  - `verify:T7` — confirmed: The quotes match: ./.env is in sandbox denyRead (the only excluded command is `pnpm install`), T7:38 requires DATABASE_URL to come only from that file, and neither T7 nor T24 assigns `make migrate` to a person; the T8:62 rule covers later conditions and does not name `make migrate`. The loadEnvFile side risk remains untested.

#### T7-F2

- **Category:** dod-not-verifiable
- **Severity:** low
- **Claim:** A green `make typecheck` does not cover the new apps/server/drizzle.config.ts, because the server tsconfig includes only `src`. T7 does not list tsconfig.json, and T24's file list does not include it either. A type error in the config would pass the DoD check; only running `make db-generate` or `make migrate` would exercise the file. Whether T24's type-aware lint will reject a root file outside the tsconfig project is not verified, since T24 is not implemented.
- **Evidence:**

~~~text
apps/server/tsconfig.json:14 — "\"include\": [\"src\"]"; apps/server/package.json:10 — "\"typecheck\": \"tsc --noEmit\""; docs/features/game-play/tasks/t07-drizzle-schema-and-generated-migration.md:40 — "`make lint` and `make typecheck` are green."
~~~

- **Verifier reasons:**
  - `verify:T7` — confirmed: apps/server/tsconfig.json:14 includes only `src` and `typecheck` is plain `tsc --noEmit`, so the root drizzle.config.ts is not typechecked; neither T7 nor T24 lists tsconfig.json or promises to cover root files (T24's effect on root files is still unverified).

### T8

#### T8-F1

- **Category:** dod-not-verifiable
- **Severity:** medium
- **Claim:** The DoD requires `findCommandOutcome` to return 'the original outcome', but no outcome is stored. `game_commands` holds only game_id, command_id and created_at, and the data model says a repeat returns ok with the current snapshot. A test therefore has no defined value to compare against, beyond whether the command is recorded. Fix: define the return as 'accepted / not found' (plus any value derived from other tables) and reword What and DoD to match.
- **Evidence:**

~~~text
docs/features/game-play/tasks/t08-drizzle-game-repository.md:50 — "a duplicate `commandId` is detected, and `findCommandOutcome` returns the original outcome;" | t08-drizzle-game-repository.md:25 — "the stored outcome of an already accepted command" | docs/features/game-play/migrations/20261115120003_create_game_commands.up.sql:2-4 — only "game_id", "command_id", "created_at" | docs/features/game-play/data-model.md:156 — "A repeat of an accepted command returns `ok` with the current snapshot"
~~~

- **Verifier reasons:**
  - `verify:T8` — rejected: The quotes are accurate and no outcome column exists, but only accepted commands are recorded (data-model.md:156) and a repeat is defined as ok plus the current snapshot (events.md:71), so the original outcome is determined and testable as recorded/accepted versus not found; 'stored outcome' is loose wording, not an unverifiable DoD.
  - `tiebreak1:T8` — confirmed: Quotes match (t08:25, t08:50, up.sql:2-4, data-model.md:156) and no dep or schema adds an outcome column; this is a wording/return-type gap rather than a blocker (severity looks more like low), since only accepted commands are recorded and events.md:71 implies the outcome is just accepted plus the current snapshot.

#### T8-F2

- **Category:** dependency-graph
- **Severity:** medium
- **Claim:** T16 depends on a port surface that T8's What does not provide (closest category). The contract gives `game:offer_rematch` and `game:close_rematch` a commandId that must be recorded when accepted. T8 records commands only in Save and `acceptRematch`; its rematch_offers operations (insert, close, find open) take no commandId. T16 may not change the port. Fix: in T8, make offer insert and close record the commandId in the same transaction.
- **Evidence:**

~~~text
docs/features/game-play/tasks/t08-drizzle-game-repository.md:33 — "`rematch_offers`: insert, close, find open." | docs/features/game-play/tasks/t16-rematch-slice.md:30 — "T16 does not change the repository port." | docs/features/game-play/contracts/events.md:71 — "every action except `game:join` carries `commandId`" | docs/features/game-play/data-model.md:156 — "only **accepted** commands, in the same transaction as their effect"
~~~

- **Verifier reasons:**
  - `verify:T8` — confirmed: T8's What records commandId only in Save (described as games update, half_moves and game_commands) and in acceptRematch; the rematch_offers insert/close (t08:33) promise no commandId or shared transaction, while T16 may not change the port (t16:30) and accepted offer/close commands must be recorded with their effect (data-model.md:156).

#### T8-F3

- **Category:** architecture
- **Severity:** medium
- **Claim:** files_hint omits the domain aggregate, yet loading a game and the full round-trip require the infrastructure adapter to rebuild a `Game` from persisted state and read every column back. T5 describes only creation from pairing data, and neither T5's What nor T8 promises a restore/reconstitute API or fields such as version, match_id and previous_game_id. T8 will probably have to edit `domain/game.ts`. Fix: add it to T8's What and files_hint, or add the restore API to T5.
- **Evidence:**

~~~text
docs/features/game-play/tasks/t08-drizzle-game-repository.md:7 — files_hint lists "apps/server/src/game/domain/ports/game-repository.ts" and no "domain/game.ts" | t08-drizzle-game-repository.md:48 — "a full round-trip of every column;" | docs/features/game-play/tasks/t05-game-aggregate-core.md:23 — "Create a game from pairing data: players snapshot (id, nickname, rating?), colours, time control, status `active`, the start position."
~~~

- **Verifier reasons:**
  - `verify:T8` — confirmed: files_hint (t08:7) omits domain/game.ts, and no T5, T6 or T8 text promises a restore/reconstitute API for loading a persisted Game (T5 describes only creation from pairing data); the impact is limited because files_hint is only a hint and T8 already runs after T6.

### T9

#### T9-F1

- **Category:** architecture
- **Severity:** medium
- **Claim:** T9 uses a `GameBroadcaster` port but gives it no layer or file: files_hint lists only `event-publisher.ts` as a port. The SAD and server rules put every other port in `domain/`, but T9's snapshot read model is application-level and `domain/` may not import `application/` (`domain-only-own-domain`). The task needs to say where the port lives and what it takes: either a domain port that receives only domain data or a gameId, or an application port recorded as a second override.
- **Evidence:**

~~~text
docs/features/game-play/tasks/t09-command-pipeline.md:28 — "after commit: notify a `GameBroadcaster` port (implemented by the gateway in T14)"; docs/features/game-play/tasks/t09-command-pipeline.md:7 — files_hint names no GameBroadcaster file: "apps/server/src/game/application/event-publisher.ts", "apps/server/src/shared/events/"; docs/features/game-play/sad.md:167 — "All other ports stay in `domain`."; apps/server/.dependency-cruiser.cjs:41 — "to: { path: '^src/', pathNot: '^src/$1/domain/' },"
~~~

- **Verifier reasons:**
  - `verify:T9` — confirmed: t09:28 names GameBroadcaster but no task or SAD section places it; sad.md:167 keeps other ports in domain, depcruise:37-41 stops a domain port from carrying the application-level snapshot (t09:47), and T8 (todo) does not deliver it. The command-queue/ directory in files_hint could host it, but the task does not say so.

#### T9-F2

- **Category:** architecture
- **Severity:** medium
- **Claim:** 'load → domain → save in one transaction' cannot be built from T9's side. The application layer may not import the DB infrastructure, the T8 port defines load and a transactional save as separate operations with no unit-of-work, and T9 may not edit that port. The task should either say that load and domain run outside the transaction (per-game queue plus version check, transaction on save only), or T8 should expose a transactional operation. ADR-0003 (a) also says the deadline comparison happens inside the transaction.
- **Evidence:**

~~~text
docs/features/game-play/tasks/t09-command-pipeline.md:27 — "load → domain → save in one transaction;"; docs/features/game-play/tasks/t08-drizzle-game-repository.md:23 — "T9, T11 and T16 use these operations and do not edit the port or the adapter."; docs/features/game-play/tasks/t08-drizzle-game-repository.md:26 — "Save in one transaction:"; apps/server/.dependency-cruiser.cjs:48 — "to: { path: '^src/($1/(infrastructure|presentation)/|infrastructure/)' },"
~~~

- **Verifier reasons:**
  - `verify:T9` — confirmed: t08:23-29 gives separate load, findCommandOutcome and transactional save with no unit-of-work, T9 may not edit that port, and depcruise:43-49 bars application from infrastructure, so load-domain-save cannot share one transaction as t09:27 and ADR-0003 (a) word it.

#### T9-F3

- **Category:** dod-not-verifiable
- **Severity:** medium
- **Claim:** The DoD item 'a rejected command publishes nothing' is wrong for the AC-10 late move, so a test cannot prove it as worded while meeting the contract. A half-move after the deadline is rejected with `game.over`, but the game first ends by Timeout, which T9 says must publish `GameEnded` once. An implementation that satisfies the DoD literally could drop `GameEnded`. Reword it to exempt the Timeout triggered by a late move, and add a test that expects `GameEnded` there.
- **Evidence:**

~~~text
docs/features/game-play/tasks/t09-command-pipeline.md:42 — "a rejected command publishes nothing."; docs/features/game-play/contracts/events.md:152 — "`game.over` (incl. own deadline already passed — the game ends by Timeout first, AC-10)"; docs/features/game-play/tasks/t09-command-pipeline.md:28 — "`GameEnded` once per game end, never for an abort (AC-34)"
~~~

- **Verifier reasons:**
  - `verify:T9` — confirmed: A late half-move is rejected with game.over yet ends the game by Timeout (events.md:152), and sad.md's 'Half-move against the clock' flow publishes GameEnded on that rejected branch, which contradicts 'a rejected command publishes nothing' (t09:42) against t09:28.

### T10

No confirmed findings.

### T11

#### T11-F1

- **Category:** architecture
- **Severity:** medium
- **Claim:** The task defines only a publishing side. It requires a `MatchCreated` handler and delivery to consumers, but names no subscribe mechanism: T9's `EventPublisher` port is where events are handed over, `application/` may not import the adapter in `infrastructure/`, and the adapter's path `game/infrastructure/` cannot be imported by boost or match because of `no-cross-bc`. The task must say how handlers subscribe: a subscribe port, the adapter calling the use case, or `@nestjs/event-emitter`. That package is suggested by events.md, is not installed, and is not named in the task's install step, which adds only `uuid`.
- **Evidence:**

~~~text
docs/features/game-play/tasks/t11-integration-events-and-game-creation.md:24-25 — "The in-process adapter for the `EventPublisher` port from T9" / "`MatchCreated` handler → `CreateGameFromPairing`, in one transaction:"; apps/server/.dependency-cruiser.cjs:48 — "to: { path: '^src/($1/(infrastructure|presentation)/|infrastructure/)' },"; apps/server/.dependency-cruiser.cjs:69 — "to: { path: '^src/[^/]+/', pathNot: '^src/($1|shared|infrastructure)/' },"; docs/features/game-play/contracts/events.md:198 — "in-process bus behind the `EventPublisher` port in each context's `application` (ADR-0006); e.g. `@nestjs/event-emitter`."
~~~

- **Verifier reasons:**
  - `verify:T11` — confirmed: Quotes and depcruise rules check out, and neither T11 (lines 24-31) nor deps T9/T10 name a subscribe mechanism (@nestjs/event-emitter is not installed or in the install step); it is an unspecified design choice rather than a blocker, since the adapter calling the use case or wiring in game.module.ts would both be legal.

#### T11-F2

- **Category:** dod-not-verifiable
- **Severity:** medium
- **Claim:** AC-25b is claimed and 'What' says to close both players' open rematch offers, but no DoD item tests it, so the task can pass without it. The contract also requires a `game:snapshot` push to the players of the affected game. The task's 'What' does not mention that push (for example through T9's `GameBroadcaster`), and the DoD does not check it.
- **Evidence:**

~~~text
docs/features/game-play/tasks/t11-integration-events-and-game-creation.md:27 — "close the open rematch offers of both players (AC-25b);"; the DoD test list at lines 37-44 has no rematch-offer item; docs/features/game-play/contracts/events.md:162 — "Starting another game cancels open rematch offers inside that game's creation transaction (AC-25b); players of the affected game get a `game:snapshot` push."
~~~

- **Verifier reasons:**
  - `verify:T11` — confirmed: T11:27 claims AC-25b but the DoD (T11:37-46 and tasks.json) has no rematch-offer item, and the game:snapshot push required by events.md:162 is absent from T11 and not promised by T9, T10 or later T14/T16 (an earlier _audit file surfaced in my grep; this verdict rests on the primary files).

### T12

#### T12-F1

- **Category:** dod-not-verifiable
- **Severity:** low
- **Claim:** T12 claims AC-24, and the test plan assigns it a unit test ('presence change does not touch the offer'), but no T12 DoD item covers it. T12 builds only a presence registry with no notion of a rematch offer, and the offer use cases arrive in T16 (not in T12's deps: T1, T24). So T12 cannot prove AC-24. The offer-survives-offline behaviour needs to be proven in T16, or the T12 test-plan row reworded as presence-only.
- **Evidence:**

~~~text
docs/features/game-play/test-plan.md:118 — "| AC-24 | rematch offer survives going offline | U | presence change does not touch the offer | T12 |"; docs/features/game-play/tasks/t12-presence-registry.md:32-36 — "Unit tests pass for:" lists only "two tabs, one closes → still online; both close → exactly one offline transition; a reconnect → online; separate games are independent" (no offer item); docs/features/game-play/tasks/t16-rematch-slice.md:23 — "`OfferRematch`, `AcceptRematch`, `CloseRematch`, all through the ended game's queue."
~~~

- **Verifier reasons:**
  - `verify:T12` — confirmed: Quotes check out (test-plan.md:118, t12 DoD lines 32-36, t16 line 23): T12 lists AC-24, but neither its DoD nor the tasks.json dod covers the offer, and its deps (T1, T24) provide no offer to leave untouched; T16 already claims AC-24 with an integration row (test-plan.md:119), so only the T12 unit row needs rewording as presence-only.

### T13

No confirmed findings.

### T14

#### T14-F1

- **Category:** deps-tools
- **Severity:** medium
- **Claim:** T14 requires DTO validation that rejects unknown fields (and its DoD says an extra field is rejected), but it names no validation library and does not say the validation is hand-written. No validator is a direct dependency of apps/server, and the direct deps (T2, T9, T12, T13) do not promise one. zod is in pnpm-lock.yaml but is not declared in apps/server/package.json. The implementer would have to pick and install an unnamed package, or decide to hand-write the checks. Fix: name the packages in the install bullet, or say the validation is hand-written.
- **Evidence:**

~~~text
docs/features/game-play/tasks/t14-game-gateway-core.md:28 — "- DTO validation: an unknown field → `game.invalid_message`."; docs/features/game-play/tasks/t14-game-gateway-core.md:23 — "- Install `@nestjs/websockets`, `@nestjs/platform-socket.io` and `socket.io` (`pnpm add` in `apps/server`), and `socket.io-client` as a dev dependency" (no validator listed); apps/server/package.json:23 — "\"dependencies\": {" (the block holds only @chessboost/contracts, @nestjs/common, @nestjs/core, @nestjs/platform-node, reflect-metadata, rxjs; no validation library); docs/features/game-play/contracts/events.md:295 — "Validator: none in the repo yet — sad.md §8 requires schema-validated DTOs with unknown fields rejected; the library is chosen in implement-tasks."
~~~

- **Verifier reasons:**
  - `verify:T14` — confirmed: All quotes check out: T14 lines 23/28 and DoD line 42 name no validator and do not say the checks are hand-written; apps/server/package.json declares none (zod is only transitive in pnpm-lock.yaml); no task file, deps T2/T9/T12/T13 included, promises one; events.md:295 explicitly leaves the library choice to implement-tasks.

### T15

No confirmed findings.

### T16

#### T16-F1

- **Category:** architecture
- **Severity:** medium
- **Claim:** AC-25b is claimed by T16, but nothing promises a way to push game:snapshot to the other ended game whose waiting offer is cancelled when the rematch is accepted (or a pairing creates a game). The T8 close and acceptRematch operations are not said to return the affected game ids, T11 only closes the offers, and T16 forbids changing the port. T16's DoD has no item for this either.
- **Evidence:**

~~~text
docs/features/game-play/contracts/events.md:162 — "Starting another game cancels open rematch offers inside that game's creation transaction (AC-25b); players of the affected game get a `game:snapshot` push."; docs/features/game-play/tasks/t08-drizzle-game-repository.md:31 — "Close the open rematch offers of given players inside the same transaction (AC-25b)."; docs/features/game-play/tasks/t11-integration-events-and-game-creation.md:27 — "close the open rematch offers of both players (AC-25b);"; docs/features/game-play/tasks/t16-rematch-slice.md:30 — "T16 does not change the repository port."
~~~

- **Verifier reasons:**
  - `verify:T16` — confirmed: Quotes check out (events.md:162, T8:31, T11:27, T16:30); no task, including T9/T14's per-command GameBroadcaster and T16's DoD, promises affected game ids or a game:snapshot push to the other ended games whose offers were cancelled.

#### T16-F2

- **Category:** architecture
- **Severity:** medium
- **Claim:** OfferRematch and CloseRematch go through the command queue, and accepted commands must be recorded in game_commands in the same transaction as their effect. The T8 port promises that ledger write only for Save (games + half_moves) and acceptRematch. Its rematch_offers insert and close operations are listed without it, and T16 may not edit the port.
- **Evidence:**

~~~text
docs/features/game-play/data-model.md:156 — "only **accepted** commands, in the same transaction as their effect."; docs/features/game-play/tasks/t08-drizzle-game-repository.md:33 — "`rematch_offers`: insert, close, find open."; docs/features/game-play/tasks/t08-drizzle-game-repository.md:23 — "T9, T11 and T16 use these operations and do not edit the port or the adapter."; docs/features/game-play/tasks/t16-rematch-slice.md:23 — "`OfferRematch`, `AcceptRematch`, `CloseRematch`, all through the ended game's queue."
~~~

- **Verifier reasons:**
  - `verify:T16` — confirmed: data-model.md:156 requires the ledger write in the effect's transaction, but T8's port lists game_commands only for Save (games + half_moves + game_commands) and acceptRematch, not for the rematch_offers insert/close that T16 may not change.

#### T16-F3

- **Category:** architecture
- **Severity:** medium
- **Claim:** The rematch rules (offer only on an ended game, a repeat is one offer, a counter-press is agreement) have no domain home. files_hint lists only application and presentation paths, although ARCHITECTURE puts rules in domain and the SAD puts rematch offers in the Game aggregate. T6 adds only draw offers to the aggregate, so T16 needs domain files (the aggregate or a rematch-offer rule, plus typed errors) that it does not list.
- **Evidence:**

~~~text
docs/features/game-play/tasks/t16-rematch-slice.md:7 — "files_hint: ["apps/server/src/game/application/rematch/", "apps/server/src/game/presentation/game.gateway.ts", "apps/server/src/game/application/get-snapshot.ts"]"; docs/features/game-play/sad.md:175 — "Game aggregate (position, clocks, draw/rematch offers, status, game-end precedence),"; ARCHITECTURE.md:10 — "| `domain`         | entities, value objects, rules, ports (abstract classes) — pure TS |"; docs/features/game-play/tasks/t06-game-aggregate-offers.md:32 — "**Files:** `apps/server/src/game/domain/game.ts`, `apps/server/src/game/domain/draw-offer.ts`"
~~~

- **Verifier reasons:**
  - `verify:T16` — confirmed: sad.md:175 puts rematch offers in the Game aggregate, yet T5/T6 deliver no rematch rule and T16's files_hint has no domain path (only T5's open-ended typed-error list might cover the error codes).

#### T16-F4

- **Category:** architecture
- **Severity:** low
- **Claim:** T16's accept path calls the repository's acceptRematch from application/rematch/ and never touches the CreateGameFromPairing use case. The linked ADR-0007 requires a rematch to create the game through the same use case as MatchCreated, so either the What or the ADR needs to be reconciled.
- **Evidence:**

~~~text
docs/features/game-play/adr/0007-game-context-owns-rematch-and-presence.md:50 — "Two paths create games; both must use the same use case and the same uniqueness rule."; docs/features/game-play/tasks/t16-rematch-slice.md:30 — "The accept transaction is the T8 `acceptRematch`; T16 does not change the repository port."
~~~

- **Verifier reasons:**
  - `verify:T16` — confirmed: ADR-0007:50 (and its Option 1 text) requires both creation paths to use the same use case, while T16:30 goes through the repository's acceptRematch and never mentions CreateGameFromPairing.

#### T16-F5

- **Category:** dependency-graph
- **Severity:** low
- **Claim:** T16 says it runs after T15 because both edit game.gateway.ts, but T15 (status todo) is not in its deps. The order exists only in prose (task note and epic serialization lane), so a scheduler reading deps could start T16 alongside or before T15.
- **Evidence:**

~~~text
docs/features/game-play/tasks/t16-rematch-slice.md:48 — "Runs after T15 in the `game.gateway.ts` lane."; docs/features/game-play/tasks/t16-rematch-slice.md:5 — "deps: ["T11", "T14"]"
~~~

- **Verifier reasons:**
  - `verify:T16` — rejected: T15 is absent from deps, but T15 and T16 both list game.gateway.ts in files_hint, which implement-tasks (and _epic.md's lanes) serializes, and its Kahn phasing puts T15 a level before T16 (which waits on T11), so the order is not prose-only.
  - `tiebreak1:T16` — confirmed: Both quotes exist (t16 lines 5 and 48), T15 is todo and not a direct or transitive dep of T16, and the epic graph has no T15->T16 edge (only the lane at _epic.md:123). Caveat: implement-tasks adds a synthetic dep for overlapping files_hint (both list game.gateway.ts), so parallel runs are guarded; only the T15-before-T16 order is not guaranteed by deps.

### T17

#### T17-F1

- **Category:** architecture
- **Severity:** high
- **Claim:** 'What' makes the short-lived CLI a second timer-owning server process. It boots the Nest modules, so the OnApplicationBootstrap -> rearmAll() that T17 adds also fires inside the CLI. CreateGameFromPairing also arms an abort timer there. The CLI could keep running on live timers or the sweep, or run CheckTime on active games outside the server's per-game queue, with no broadcast to players. This conflicts with ADR-0004's one-process timer model. The task says nothing about disabling re-arm, sweep or arming in CLI mode, or about closing the context and exiting.
- **Evidence:**

~~~text
docs/features/game-play/tasks/t17-module-wiring-and-pairing-cli.md:24-25 — "`OnApplicationBootstrap` → `TimerService.rearmAll()`." / "it boots a Nest application context (modules only — no HTTP, no WebSocket) and calls `CreateGameFromPairing` (T11) directly"; docs/features/game-play/tasks/t11-integration-events-and-game-creation.md:28 — "after commit, arm the abort timer"; docs/features/game-play/adr/0004-deadline-clock-with-per-game-timer-rearmed-on-boot.md:55 — "Timers live in one process — another process would need a shared scheduler."
~~~

- **Verifier reasons:**
  - `verify:T17` — confirmed: Quotes check out (T17:24-25, T11:28, ADR-0004:55); an application context runs OnApplicationBootstrap, and neither T17, its deps nor sad.md:169 (only 'short-lived') says to suppress re-arm, sweep or arming in the CLI, or how it closes (the version column guards state, not the missed broadcast).

#### T17-F2

- **Category:** dod-not-verifiable
- **Severity:** high
- **Claim:** Binding the Drizzle repository and rearmAll-on-boot into GameModule will make the existing unit specs test/app.bootstrap.spec.ts (app.init()) and test/app.module.spec.ts (compiles AppModule) depend on the database wiring. app.init() would query PostgreSQL. That breaks the rule that `make test-unit` is green with Docker stopped and no .env. T17 lists neither spec in files_hint and has no DoD item running test-unit or test, so the regression would go unnoticed. The specs need a provider override or a move to `*.int-spec.ts`.
- **Evidence:**

~~~text
apps/server/test/app.bootstrap.spec.ts:6-7 — "const app = await createApp();" / "await app.init();"; docs/features/game-play/tasks/t08-drizzle-game-repository.md:38 — "unit tests are `*.spec.ts` and never touch a database"; t17-module-wiring-and-pairing-cli.md:30 — "**Files:** `apps/server/src/game/game.module.ts`, `apps/server/src/app.module.ts`, `apps/server/src/game/presentation/create-pairing.cli.ts`, `apps/server/package.json`" (no test file)
~~~

- **Verifier reasons:**
  - `verify:T17` — confirmed: app.bootstrap.spec.ts:6-7 calls app.init() on the full AppModule and is a unit `*.spec.ts`, so a boot-time rearmAll over the Drizzle repository would hit PostgreSQL; T17's files and DoD cover neither that spec nor test/test-unit (app.module.spec only compiles, so it sees wiring but not the hook).

#### T17-F3

- **Category:** dod-not-verifiable
- **Severity:** medium
- **Claim:** No existing command, or one promised by a dep, proves that both players can `game:join` a CLI-created game while the server runs, or that its abort timer is armed within 5 s. The web game page (T19) and e2e (T23) are not deps. The T14 socket tests run against a Nest test app, not a separate CLI process plus a running server. T10 specifies no log when the sweep arms a new timer. The DoD names no script, test or observable signal.
- **Evidence:**

~~~text
docs/features/game-play/tasks/t17-module-wiring-and-pairing-cli.md:36 — "With the server running, `create-pairing` creates a game that both players can `game:join`, and the server arms its abort timer within one sweep (≤ 5 s) without a restart."; Makefile:1 — ".PHONY: dev test db-generate migrate arch typecheck" (no e2e or smoke target)
~~~

- **Verifier reasons:**
  - `verify:T17` — confirmed: DoD T17:36 names no script or test; no Makefile target or dep runs the separate CLI against a running server (T10's fake-scheduler test proves only the sweep mechanism, T14 only a Nest test app), and T10 logs nothing on arming.

#### T17-F4

- **Category:** dod-not-verifiable
- **Severity:** medium
- **Claim:** The boot test in the DoD has no file in files_hint/Files and no named command. The test plan treats AC-29b as integration on real PostgreSQL, so it would be an `*.int-spec.ts` run by `make test`. T17's DoD does not mention `make test`, and an agent in the sandbox cannot run it (a person must).
- **Evidence:**

~~~text
docs/features/game-play/tasks/t17-module-wiring-and-pairing-cli.md:37 — "A boot test with an overdue game ends it exactly once."; docs/features/game-play/tasks/t08-drizzle-game-repository.md:62 — "a person runs `make test` (integration) and `make e2e` outside the sandbox"
~~~

- **Verifier reasons:**
  - `verify:T17` — confirmed: T17:37 names no file or command, test-plan.md:144 makes AC-29b an integration test (T8, T17), and T8:62 says a person runs `make test` outside the sandbox, which T17's DoD does not mention.

#### T17-F5

- **Category:** deps-tools
- **Severity:** medium
- **Claim:** The new `create-pairing` package script is a third process entry point that needs DATABASE_URL from the root .env, but T17 does not say how it is loaded. T7 adds loading only to drizzle.config.ts and main.ts, and T8 only to the test scripts. Run on the host with `pnpm --filter @chessboost/server create-pairing`, the CLI would have no database URL unless the variable is already exported.
- **Evidence:**

~~~text
docs/features/game-play/tasks/t17-module-wiring-and-pairing-cli.md:27 — "in dev and e2e it runs on the host as a server package script: `pnpm --filter @chessboost/server create-pairing …`"; docs/features/game-play/tasks/t07-drizzle-schema-and-generated-migration.md:24 — "`drizzle.config.ts` and `main.ts` call Node's built-in `process.loadEnvFile('../../.env')` when that file exists"
~~~

- **Verifier reasons:**
  - `verify:T17` — confirmed: T7:24 loads .env only in drizzle.config.ts and main.ts, T8:37 only in test scripts, the Makefile exports nothing, and T17 says nothing about env loading for the new create-pairing script.

#### T17-F6

- **Category:** architecture
- **Severity:** low
- **Claim:** 'What' and the DoD need two results that the deps do not promise: a gameId returned by CreateGameFromPairing (and a busy-player failure the CLI can see, not only a GameNotStarted event), and a re-armed count from rearmAll() to log. Neither create-game-from-pairing.ts nor timer-service.ts is in files_hint, so T17 may have to edit files outside its listed scope.
- **Evidence:**

~~~text
docs/features/game-play/tasks/t17-module-wiring-and-pairing-cli.md:26 — "prints the new `gameId`"; t17-module-wiring-and-pairing-cli.md:35 — "logs how many games it re-armed"; docs/features/game-play/tasks/t10-timer-service.md:26 — "`rearmAll()` on boot: a deadline that is already past is enqueued now."; docs/features/game-play/tasks/t11-integration-events-and-game-creation.md:25 — "`MatchCreated` handler → `CreateGameFromPairing`, in one transaction:"
~~~

- **Verifier reasons:**
  - `verify:T17` — confirmed: Neither T11 nor T10 promises a returned gameId, busy-player result or re-armed count, and presentation cannot subscribe to shared events (the count alone could be derived in game.module.ts via listActive(), but the gameId gap stands).

### T18

#### T18-F1

- **Category:** architecture
- **Severity:** medium
- **Claim:** T18's What never says which server URL useGame connects to. .env.example names NUXT_PUBLIC_WS_URL, but the only nuxt.config.ts change T18 asks for is routeRules, and the config declares no runtimeConfig. Web and server are separate dev processes, the server defaults to port 3000, and `nuxt dev` also starts from 3000 by default, so a socket with no URL would target the web origin. The fake-socket tests would still pass. Fix: name the variable, declare runtimeConfig.public for it in nuxt.config.ts, and state the dev value or fallback. Server-side CORS with credentials for that origin also needs an owning task, probably T14.
- **Evidence:**

~~~text
docs/features/game-play/tasks/t18-use-game-composable.md:25 — "- Set `routeRules: { \"/game/**\": { ssr: false } }`."; t18-use-game-composable.md:27 — "connect with `withCredentials: true` and `game:join`" (no URL is named); .env.example:7 — "NUXT_PUBLIC_WS_URL="; apps/server/src/main.ts:6 — "const port = Number(process.env.SERVER_PORT ?? 3000);"; apps/web/package.json:6 — "\"dev\": \"nuxt dev\","; apps/web/nuxt.config.ts:6 — "modules: ['shadcn-nuxt']," (the file has no runtimeConfig block); docs/architecture-map.md:61 — "no `runtimeConfig` in `nuxt.config.ts`, no gateway".
~~~

- **Verifier reasons:**
  - `verify:T18` — confirmed: Quotes check out; neither T18, its deps (T2 done, T24 todo) nor T14 names a server URL, runtimeConfig or CORS, and nuxt.config.ts declares no runtimeConfig, so a URL-less socket would target the web origin while fake-socket tests still pass (Nuxt's default port and Socket.IO CORS behaviour are from general knowledge, not checked against docs).

#### T18-F2

- **Category:** architecture
- **Severity:** low
- **Claim:** The What prescribes `exclude: ['e2e/**']`. As far as I know, setting Vitest's `test.exclude` replaces the default list, including `**/node_modules/**`, so this literal value could let `make test-unit` collect spec files outside the app's own code. Fix: write `exclude: [...configDefaults.exclude, 'e2e/**']`. Not verified: Vitest is not installed and Context7 was not available here.
- **Evidence:**

~~~text
docs/features/game-play/tasks/t18-use-game-composable.md:24 — "`exclude: ['e2e/**']`, so T23's Playwright specs stay out"; apps/web/package.json devDependencies list only "@tailwindcss/vite", "tailwindcss", "typescript", "vue-tsc" (no vitest yet, so the default could not be checked locally).
~~~

- **Verifier reasons:**
  - `verify:T18` — confirmed: The quotes check out, and in Vitest a user-set test.exclude replaces the defaults (extending needs configDefaults.exclude), but this rests on prior knowledge: Vitest is not installed in this repo, Context7 was not among my tools, and whether @nuxt/test-utils' defineVitestConfig merges extra excludes back in is unverified; copies of Vitest seen in other projects on this machine were not opened.

### T19

#### T19-F1

- **Category:** architecture
- **Severity:** medium
- **Claim:** files_hint and the What section's Files line omit apps/web/app/components/game/GameScreen.vue, but T19 cannot deliver its What without editing it. GameScreen renders MoveList unconditionally, so hiding it means editing GameScreen. It also renders BoostCounter and BoostStatus from the boost fields that T19 leaves empty, and it alone chooses what each PlayerClock receives (time, running), which affects the abort countdown and the skeleton. T20 describes itself as first in the GameScreen.vue lane, which assumes T19 does not touch that file.
- **Evidence:**

~~~text
docs/features/game-play/tasks/t19-game-page-and-snapshot-mapping.md:32 — "Boost fields stay empty. `MoveList` is hidden (PRD §3 non-goal)."; docs/features/game-play/tasks/t19-game-page-and-snapshot-mapping.md:34 — "**Files:** `apps/web/app/pages/game/[id].vue`, `apps/web/app/lib/snapshot-to-view.ts`, `apps/web/app/types/game.ts`, `apps/web/app/components/game/PlayerClock.vue`"; apps/web/app/components/game/GameScreen.vue:61 — "<MoveList class="min-h-0 flex-1 [grid-area:moves]" :moves="game.moves" :ply-count="game.plyCount" />"; apps/web/app/components/game/GameScreen.vue:27 — ":time-ms="timeOf(top.color)""; docs/features/game-play/tasks/t20-board-moves-and-promotion.md:44 — "First in the `GameScreen.vue` lane: T20 → T21 → T22."
~~~

- **Verifier reasons:**
  - `verify:T19` — confirmed: GameScreen.vue:61 renders MoveList unconditionally, so hiding it needs a file outside T19's files list (t19:34), and no dep delivers that. Schedule-driven BoostCounter/BoostStatus would also still render. Caveat: presence or abort data could reach PlayerClock through the `player` prop without editing GameScreen.

#### T19-F2

- **Category:** dependency-graph
- **Severity:** medium
- **Claim:** T19 must show a live abortRemainingMs countdown (AC-33), but its dep T18 promises only an active-side countdown. In the abort window the contract sets clock.running to null, so nothing T18 delivers ticks the abort countdown. Neither task says who ticks it, and useGame.ts is not in T19's files_hint.
- **Evidence:**

~~~text
docs/features/game-play/tasks/t19-game-page-and-snapshot-mapping.md:29 — "clocks, presence markers, and the `abortRemainingMs` countdown in place of the main clock;"; docs/features/game-play/tasks/t18-use-game-composable.md:29 — "local countdown with monotonic time from receipt, active side only;"; docs/features/game-play/contracts/events.md:107 — "derived: side to move when `status = active` and `halfMoveCount ≥ 2`, else null"
~~~

- **Verifier reasons:**
  - `verify:T19` — confirmed: T18 (t18:30 now, not :29; DoD 'only for the active side') promises no abortRemainingMs tick, and clock.running is null in the abort window (events.md:107). T19:29 names the countdown under snapshotToView but not where it ticks; useGame.ts is not in its files_hint, though the page or PlayerClock could host the tick.

#### T19-F3

- **Category:** architecture
- **Severity:** low
- **Claim:** T19 adds status, result, draw and rematch fields to GameView, but files_hint omits apps/web/app/pages/game/demo.vue, which builds a typed GameView literal. If the new fields are required, demo.vue must change too, or the web typecheck in the DoD (added by T24) fails. The task marks only rating and presence as optional.
- **Evidence:**

~~~text
docs/features/game-play/tasks/t19-game-page-and-snapshot-mapping.md:30 — "`GameView` gets these fields here, so T21 and T22 do not touch the types or the mapper."; apps/web/app/pages/game/demo.vue:7 — "const game: GameView = {"; docs/features/game-play/tasks/t24-lint-and-repo-typecheck.md:26 — "`make typecheck` covers the server, `@chessboost/contracts` and web (`nuxi typecheck`)."
~~~

- **Verifier reasons:**
  - `verify:T19` — confirmed: demo.vue:7 is a typed GameView literal inside the typechecked `app/**` and is absent from T19's files_hint. T19 marks only rating and presence optional, so required status/result/draw/rematch fields would break `make typecheck` unless demo.vue is edited.

### T20

#### T20-F1

- **Category:** deps-tools
- **Severity:** medium
- **Claim:** The move sound needs an audio asset that is not in the repo (apps/web/public/sounds/ does not exist). The task names no file, format, source or licence, and no dependency task provides one. The mocked 'sound plays once' test could pass while AC-01 'hear the move sound' is not met.
- **Evidence:**

~~~text
docs/features/game-play/tasks/t20-board-moves-and-promotion.md:30 — "**Files:** `apps/web/app/components/game/GameBoard.vue`, `apps/web/app/components/game/PromotionPicker.vue`, `apps/web/public/sounds/`, ..."; docs/features/game-play/tasks/t20-board-moves-and-promotion.md:28 — "- The move sound plays once per new `halfMoveCount`, for both sides' moves."; apps/web/public contains only pieces/ (no sounds/ directory).
~~~

- **Verifier reasons:**
  - `verify:T20` — confirmed: Quotes at t20:28 and t20:30 match; no sounds/ directory or audio file exists, and neither T20 nor its dep chain (T19, T18) names a file, format, source or licence or a DoD check of real audio (only the manual phone game in test-plan.md would catch it).

#### T20-F2

- **Category:** dependency-graph
- **Severity:** low
- **Claim:** T20 relies on `useGame.move(uci)` and on a rejected ack and pending/rejected state from the composable. T18, which creates useGame (reached through T19), does not name a `move` method or say that a rejection is exposed to callers; its DoD tests no rejected ack. If T18 does not expose this, T20 must edit apps/web/app/composables/useGame.ts, which is not in its files_hint.
- **Evidence:**

~~~text
docs/features/game-play/tasks/t20-board-moves-and-promotion.md:24 — "passes the pending / rejected state down, `pages/game/[id].vue` calls `useGame.move`."; docs/features/game-play/tasks/t18-use-game-composable.md:28 — "state comes from `game:snapshot`; also exposes `you` (from the `game:join` ack), `presence` (from snapshots and the `game:presence` push) and `notFound`"; docs/features/game-play/tasks/t18-use-game-composable.md:32 — "no ack → the half-move stays pending until the next snapshot;"
~~~

- **Verifier reasons:**
  - `verify:T20` — confirmed: t20:23-24 rely on useGame.move and pending/rejected state, while T18 names no move method or exposed rejection and its DoD tests no rejected ack (acks and pending are mentioned generically only); useGame.ts is not in T20's files_hint.

#### T20-F3

- **Category:** dependency-graph
- **Severity:** low
- **Claim:** The epic says T20 runs in parallel with T21 and T22. This contradicts the serialization lane on the line above it, the T20 note, and T21's dependency on T20 in tasks.json. The deps themselves are right; the sentence is wrong.
- **Evidence:**

~~~text
docs/features/game-play/tasks/_epic.md:126 — "T20 runs in parallel with T21 and T22."; docs/features/game-play/tasks/_epic.md:124 — "- `components/game/GameScreen.vue` and `pages/game/[id].vue`: T20 → T21 → T22."; docs/features/game-play/tasks/t20-board-moves-and-promotion.md:44 — "It edits `GameScreen.vue`, so it does not run in parallel with T21 or T22."
~~~

- **Verifier reasons:**
  - `verify:T20` — confirmed: _epic.md:126 says T20 runs in parallel with T21 and T22, contradicting the lane at line 124, t20:44, T21's dep on T20 and T22's dep on T21 in tasks.json.

### T21

#### T21-F1

- **Category:** dependency-graph
- **Severity:** medium
- **Claim:** T21 calls `useGame` actions for cancel, resign, offer draw, accept draw and decline draw, but no dependency promises them. T18, which owns useGame.ts, describes only generic action behaviour (commandId, ack, timeout) and names no action methods. T20 uses only `useGame.move`. T21 may therefore have to add them in apps/web/app/composables/useGame.ts, which is missing from its files_hint. Either T18 should name the methods, or T21 should list useGame.ts.
- **Evidence:**

~~~text
docs/features/game-play/tasks/t21-game-actions.md:32 — "`pages/game/[id].vue` calls the matching `useGame` actions."; docs/features/game-play/tasks/t18-use-game-composable.md:30-31 — "`commandId = crypto.randomUUID()` per action;" / "actions are sent only while connected, with an ack and a timeout." (absent: any resign / cancel / offerDraw / acceptDraw / declineDraw method); docs/features/game-play/tasks/t20-board-moves-and-promotion.md:24 — "`pages/game/[id].vue` calls `useGame.move`."
~~~

- **Verifier reasons:**
  - `verify:T21` — confirmed: Quotes at t21:32, t18:30-31 and t20:24 check out; T18 (What, DoD, tasks.json) and T19 name no cancel, resign or draw methods, and useGame.ts is not in T21's files_hint. It is a spec ambiguity rather than a proven blocker, since T18's generic actions could be read to cover them (T20's useGame.move is not named in T18 either), so medium severity looks generous.

#### T21-F2

- **Category:** dependency-graph
- **Severity:** low
- **Claim:** The test plan assigns T21 a component test that shows the result screen with Draw by agreement. That screen (`GameResult`) is created by T22, which depends on T21, so T21 cannot satisfy the row. T21's DoD leaves it out without saying so. Move the row to T22, or state that T21 covers only sending accept.
- **Evidence:**

~~~text
docs/features/game-play/test-plan.md:81 — "| AC-13 | accepting a draw shows the result | Cmp | result screen with Draw by agreement | T21 |"; docs/features/game-play/tasks/t22-result-screen-and-rematch.md:23 — "New `GameResult`, composed from `Card` + `Button`, since no existing screen fits."
~~~

- **Verifier reasons:**
  - `verify:T21` — confirmed: test-plan.md:81 assigns the result-screen component test to T21, but GameResult does not exist yet (GameScreen.vue shows no result), t22:23 creates it, T22 depends on T21, and T21's What and DoD never mention it.

### T22

#### T22-F1

- **Category:** dod-not-verifiable
- **Severity:** medium
- **Claim:** The DoD item 'each rematch state' has no complete list of states, so a test run cannot prove it is covered. 'What' lists offer, waiting, accept/decline and cancel, but not the 'rematch will not happen' notice that AC-25 and AC-25b require for the other player. An implementation that silently hides the offer would pass. The only signal is rematchOfferedBy going back to null without a rematchGameId. The DoD also has no item for two 'What' behaviours: Accept disabled while the offerer is offline (AC-24b), and navigation to rematchGameId (AC-22).
- **Evidence:**

~~~text
docs/features/game-play/tasks/t22-result-screen-and-rematch.md:25 — "Rematch states: offer, waiting, accept / decline, cancel."; same file:38 — "each rematch state;"; docs/features/game-play/PRD.md:235 — "the offer disappears and the other player sees that the rematch will not happen" (AC-25; the same outcome at PRD.md:240 for AC-25b); docs/features/game-play/contracts/events.md:90 — "its disappearance = «the rematch will not happen» (AC-25)"
~~~

- **Verifier reasons:**
  - `verify:T22` — confirmed: Quotes check out and neither the task nor its deps T19/T21 name the 'rematch will not happen' notice, though test-plan.md:122,124 (not referenced by the task) assigns T22 component tests for it and for the refused-accept message, which lowers the severity.

#### T22-F2

- **Category:** dod-not-verifiable
- **Severity:** medium
- **Claim:** (Closest category: this is a mismatch between the task and AC-25 / the event contract.) 'What' says New game closes only the player's own offer. AC-25 also requires the offer to disappear when the player who received it chooses New game, and the contract sends game:close_rematch for New game from either player. The DoD item does not say which case to test, so a test of the own-offer case alone would pass while AC-25 is broken. Fix: New game sends game:close_rematch whenever any offer is waiting (it is a no-op otherwise), and the DoD tests the opponent-offer case.
- **Evidence:**

~~~text
docs/features/game-play/tasks/t22-result-screen-and-rematch.md:28 — "New game closes the own offer, then goes to `/`."; same file:39 — "New game emits `game:close_rematch` before navigating;"; docs/features/game-play/PRD.md AC-25 (from line 232) — "the opponent declines it or chooses New game"; docs/features/game-play/contracts/events.md:160 — "New game (either player, before navigating — AC-26). An idempotent no-op when no offer waits"
~~~

- **Verifier reasons:**
  - `verify:T22` — confirmed: Task line 28 says New game closes 'the own offer' and DoD line 39 names no case, while PRD AC-25, events.md:160 and sad.md:696 require either player's New game to close a waiting offer; test-plan.md:127 does not specify the opponent-offer case either.

### T23

#### T23-F1

- **Category:** dependency-graph
- **Severity:** high
- **Claim:** T23 drives real browsers against the real server, but no dep promises the web-to-server connection settings. No task says where useGame gets the server URL (.env.example has NUXT_PUBLIC_WS_URL, nuxt.config.ts declares no runtimeConfig). No task, ADR or SAD mentions CORS with credentials on the gateway, although web and server are separate origins and the identity is a cookie. T23's files_hint covers neither apps/web/app, nuxt.config.ts nor apps/server/src, so a gap found here cannot be fixed within the task. Fix: add the server URL to T18 and the CORS origin and credentials setting to T14. That Socket.IO needs explicit CORS here comes from background knowledge and was not checked against docs.
- **Evidence:**

~~~text
docs/features/game-play/tasks/t18-use-game-composable.md:27 — "connect with `withCredentials: true` and `game:join`; the identity is the cookie the browser already carries" (no server URL named); .env.example:7 — "NUXT_PUBLIC_WS_URL="; apps/web/nuxt.config.ts:6 — "modules: ['shadcn-nuxt']," (the config has no runtimeConfig block); docs/features/game-play/tasks/t14-game-gateway-core.md:25 — "Handshake → `CurrentPerson`. On failure, `connect_error` with `auth.unauthenticated`." (no CORS or origin setting in T14; a case-insensitive grep for 'cors' over docs/features/game-play, outside _audit, and docs/adr finds nothing)
~~~

- **Verifier reasons:**
  - `verify:T23` — confirmed: No task (T18, T14, T13 or other deps) names the server URL or a gateway CORS/credentials setting, nuxt.config.ts has no runtimeConfig, app.factory.ts enables no CORS, and T23's files exclude both places; T18 does own nuxt.config.ts but promises no URL, and the Socket.IO CORS requirement itself was not checked against docs.

#### T23-F2

- **Category:** dod-not-verifiable
- **Severity:** medium
- **Claim:** The Notes require the agent loop to prove that the suite compiles, but no existing or planned make target does that. The server tsconfig includes only src, so apps/server/test/e2e/ is not type-checked, and Jest is set to ignore that folder. T24 adds `nuxi typecheck` for web, but the generated Nuxt tsconfigs include neither apps/web/e2e/ nor playwright.config.ts. A green `make typecheck` therefore says nothing about the suite. Fix: name a compile check behind a make target (an e2e tsconfig in the typecheck script, or `playwright test --list`).
- **Evidence:**

~~~text
docs/features/game-play/tasks/t23-e2e-scripted-games.md:49 — "the agent proves `make lint` / `make typecheck` and that the suite compiles"; apps/server/tsconfig.json:14 — "\"include\": [\"src\"]"; apps/web/.nuxt/tsconfig.app.json:161 — "\"../app/**/*\"," (generated; no e2e/ entry in any .nuxt tsconfig include); docs/features/game-play/tasks/t24-lint-and-repo-typecheck.md:26 — "`make typecheck` covers the server, `@chessboost/contracts` and web (`nuxi typecheck`)."
~~~

- **Verifier reasons:**
  - `verify:T23` — confirmed: Server tsconfig includes only src, no .nuxt tsconfig includes apps/web/e2e or playwright.config.ts, `make typecheck` is server-only and T24 adds only contracts and `nuxi typecheck`, and no planned target runs `playwright test --list` or type-checks the suite.

#### T23-F3

- **Category:** deps-tools
- **Severity:** medium
- **Claim:** `make e2e` must point the migration, the server, the pairing CLI and the database assertions at chessboost_e2e, but T23 names no variable or derivation rule for that URL and no way to load the environment into the processes it starts. .env.example has no e2e entry and is not in the task's files. Fix: name a variable such as E2E_DATABASE_URL (or a derivation from DATABASE_URL) and the loading method, and add .env.example to the files if a variable is added.
- **Evidence:**

~~~text
docs/features/game-play/tasks/t23-e2e-scripted-games.md:26 — "`make e2e`: starts Postgres, recreates `chessboost_e2e` (drop, create, migrate)"; .env.example:5 — "DATABASE_URL=" (no e2e database variable in the file); docs/features/game-play/tasks/t23-e2e-scripted-games.md:36 — "**Files:** `apps/web/e2e/`, `apps/server/test/e2e/`, `apps/web/playwright.config.ts`, `apps/web/package.json`, `Makefile`, `pnpm-lock.yaml`"
~~~

- **Verifier reasons:**
  - `verify:T23` — confirmed: T23 names no e2e database URL variable or derivation, .env.example has none and is not in its files (T8 adds only TEST_DATABASE_URL); T7 makes main.ts and drizzle.config.ts load root .env, but nothing says how `make e2e` overrides it for chessboost_e2e or loads it for the harness and CLI.

#### T23-F4

- **Category:** dependency-graph
- **Severity:** low
- **Claim:** T23 calls the T17 pairing CLI with two arguments, but T17 defines four (player id and nickname for each side). A harness written from T23 alone would call it wrongly. The player ids must also match the dev_player_id cookies. Fix: copy T17's signature into T23.
- **Evidence:**

~~~text
docs/features/game-play/tasks/t23-e2e-scripted-games.md:25 — "`pnpm --filter @chessboost/server create-pairing <white> <black>`"; docs/features/game-play/tasks/t17-module-wiring-and-pairing-cli.md:27 — "arguments: `create-pairing <whitePlayerId> <whiteNick> <blackPlayerId> <blackNick> [--tc 3+2]`"
~~~

- **Verifier reasons:**
  - `verify:T23` — confirmed: T23:25 shows `create-pairing <white> <black>` while T17 (line 26, not 27) defines four positional arguments; impact is low because T23 points to the T17 script.

#### T23-F5

- **Category:** deps-tools
- **Severity:** low
- **Claim:** T23 installs the pg driver in apps/web for the database assertions but not its types. T7 adds @types/pg to apps/server only, so TypeScript specs in apps/web/e2e/ that import pg would lack declarations once they are type-checked (see F2). Fix: add `@types/pg` to T23's `pnpm add -D` list.
- **Evidence:**

~~~text
docs/features/game-play/tasks/t23-e2e-scripted-games.md:23 — "`pnpm add -D @playwright/test` and the PostgreSQL driver T7 installs (for the database assertions)"; docs/features/game-play/tasks/t07-drizzle-schema-and-generated-migration.md:23 — "Install in `apps/server`: `pnpm add drizzle-orm pg` and `pnpm add -D drizzle-kit @types/pg`"; apps/web/package.json:23 — "\"devDependencies\": {" (no pg or @types/pg)
~~~

- **Verifier reasons:**
  - `verify:T23` — confirmed: T7 installs @types/pg only in apps/server, T23 adds just @playwright/test and the driver to apps/web, and no other task adds pg types there, so specs in apps/web/e2e importing pg would lack declarations once type-checked.

#### T23-F6

- **Category:** dod-not-verifiable
- **Severity:** low
- **Claim:** 'Each listed AC has one named scenario' lists 11 ACs against 7 listed scenarios, with AC-28 and AC-31 folded into other scenarios in test-plan. No naming or tagging convention is given, so no command can check the AC-to-scenario mapping; it needs manual reading. Fix: require the AC ids in the test titles or tags, so that `playwright test --list` shows the coverage.
- **Evidence:**

~~~text
docs/features/game-play/tasks/t23-e2e-scripted-games.md:41 — "- [ ] Each listed AC has one named scenario."; docs/features/game-play/test-plan.md:203 — "### E2E-through-UI scenarios (7)"
~~~

- **Verifier reasons:**
  - `verify:T23` — confirmed: No title or tag convention or command checks the AC-to-scenario mapping; test-plan.md lines 177-185 (not 203 as cited) map all 11 ACs to the 7 scenarios, so the check is well-defined but manual.

### T24

#### T24-F1

- **Category:** deps-tools
- **Severity:** medium
- **Claim:** Type-aware lint of the server needs tsconfig coverage that T24 does not name. With `parserOptions.projectService: true`, `apps/server/test/*.ts`, jest.config.ts and the new eslint.config.mjs belong to no tsconfig, because apps/server/tsconfig.json includes only `src`. `eslint .` would report 'not found by the project service' errors on them. The task then has to change the tsconfig setup, which is not in files_hint or What, or lint only `src` and leave the tests unlinted. Simply adding `test` to the include is not enough: `rootDir: "src"` and `types: ["node"]` (no jest) would break `make typecheck`. The task should say how test and config files are covered (for example allowDefaultProject or disableTypeChecked for config files, and a tsconfig change for tests that leaves the build output layout unchanged).
- **Evidence:**

~~~text
apps/server/tsconfig.json:14 — "include": ["src"] ; apps/server/tsconfig.json:11-12 — "rootDir": "src", "types": ["node"] ; apps/server/jest.config.ts:5 — roots: ['<rootDir>/src', '<rootDir>/test'], ; docs/features/game-play/tasks/t24-lint-and-repo-typecheck.md:23 — type-aware (`parserOptions.projectService: true`) ; docs/features/game-play/tasks/t24-lint-and-repo-typecheck.md:30 — the Files list has no apps/server/tsconfig.json
~~~

- **Verifier reasons:**
  - `verify:T24` — confirmed: Quotes check out (server tsconfig includes only src, rootDir src, types node; T24 names no tsconfig change or lint scope, and no apps/server/test/tsconfig.json exists), so `test/*.ts`, jest.config.ts and eslint.config.mjs fall outside the project service; this is a spec gap rather than a blocker, since the implementer can add e.g. a test tsconfig (typescript-eslint behaviour is from memory, not run or checked against docs).

#### T24-F2

- **Category:** deps-tools
- **Severity:** low
- **Claim:** `make lint` for web depends on the generated, gitignored .nuxt/eslint.config.mjs, but T24 names no script that generates it. 'Run `nuxi prepare` before the first lint' is a one-off manual step, and apps/web has no postinstall or prepare script. On a fresh clone or worktree `make lint` would fail. The task should require `postinstall: nuxt prepare`, or run `nuxt prepare` inside the web `lint` script.
- **Evidence:**

~~~text
docs/features/game-play/tasks/t24-lint-and-repo-typecheck.md:24 — Run `nuxi prepare` before the first lint — it generates `.nuxt/eslint.config.mjs`. ; apps/web/package.json:5-7 — "scripts": { "dev": "nuxt dev", "build": "nuxt build" (no prepare or postinstall) ; .gitignore:21 — .nuxt/
~~~

- **Verifier reasons:**
  - `verify:T24` — confirmed: T24 line 24 gives `nuxi prepare` only as a step before the first lint, .nuxt/ is gitignored (.gitignore:21), apps/web has no prepare or postinstall script and no other task promises one, so a fresh clone's `make lint` is not self-contained unless the implementer chooses to chain prepare (low severity is right).

## 3. Files-touched overlap

`tracker.md`, `tasks.json` and the task's own `.md` file were excluded from `files_touched`.

Paths are compared as exact strings, so a directory entry does not match a file inside it. Those cases are listed after the shared files.

### Matrix (22×22)

A cell is the number of shared files; blank means 0.

| | T3 | T4 | T5 | T6 | T7 | T8 | T9 | T10 | T11 | T12 | T13 | T14 | T15 | T16 | T17 | T18 | T19 | T20 | T21 | T22 | T23 | T24 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **T3** | — |  | 1 |  |  |  | 1 |  |  |  |  | 1 | 1 | 1 | 1 |  |  |  |  |  |  |  |
| **T4** |  | — |  |  | 2 | 1 |  |  | 2 |  |  | 2 |  |  | 1 | 1 |  |  |  |  | 1 | 2 |
| **T5** | 1 |  | — | 2 |  | 1 | 1 |  |  |  |  | 1 | 1 | 1 | 1 |  |  |  |  |  |  |  |
| **T6** |  |  | 2 | — |  | 1 |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| **T7** |  | 2 |  |  | — | 1 |  |  | 2 |  |  | 2 |  |  | 1 | 1 |  |  |  |  | 1 | 2 |
| **T8** |  | 1 | 1 | 1 | 1 | — |  |  | 1 |  |  | 1 |  |  | 1 |  |  |  |  |  | 1 | 2 |
| **T9** | 1 |  | 1 |  |  |  | — |  | 1 |  |  | 1 | 1 | 2 | 1 |  |  |  |  |  |  |  |
| **T10** |  |  |  |  |  |  |  | — |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| **T11** |  | 2 |  |  | 2 | 1 | 1 |  | — |  |  | 2 |  |  | 1 | 1 |  |  |  |  | 1 | 2 |
| **T12** |  |  |  |  |  |  |  |  |  | — |  |  |  |  |  |  |  |  |  |  |  |  |
| **T13** |  |  |  |  |  |  |  |  |  |  | — |  |  |  |  |  |  |  |  |  |  |  |
| **T14** | 1 | 2 | 1 |  | 2 | 1 | 1 |  | 2 |  |  | — | 4 | 2 | 2 | 1 |  |  |  |  | 1 | 2 |
| **T15** | 1 |  | 1 |  |  |  | 1 |  |  |  |  | 4 | — | 2 | 1 |  |  |  |  |  |  |  |
| **T16** | 1 |  | 1 |  |  |  | 2 |  |  |  |  | 2 | 2 | — | 1 |  |  |  |  |  |  |  |
| **T17** | 1 | 1 | 1 |  | 1 | 1 | 1 |  | 1 |  |  | 2 | 1 | 1 | — |  |  |  |  |  |  | 1 |
| **T18** |  | 1 |  |  | 1 |  |  |  | 1 |  |  | 1 |  |  |  | — | 1 |  |  |  | 2 | 3 |
| **T19** |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | 1 | — | 2 | 2 | 2 |  |  |
| **T20** |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | 2 | — | 2 | 2 |  |  |
| **T21** |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | 2 | 2 | — | 2 |  |  |
| **T22** |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | 2 | 2 | 2 | — |  |  |
| **T23** |  | 1 |  |  | 1 | 1 |  |  | 1 |  |  | 1 |  |  |  | 2 |  |  |  |  | — | 3 |
| **T24** |  | 2 |  |  | 2 | 2 |  |  | 2 |  |  | 2 |  |  | 1 | 3 |  |  |  |  | 3 | — |

### Shared files per pair (64 pairs)

| Pair | Count | Shared files |
|---|---|---|
| T3–T5 | 1 | `apps/server/test/` |
| T3–T9 | 1 | `apps/server/test/` |
| T3–T14 | 1 | `apps/server/test/` |
| T3–T15 | 1 | `apps/server/test/` |
| T3–T16 | 1 | `apps/server/test/` |
| T3–T17 | 1 | `apps/server/test/` |
| T4–T7 | 2 | `apps/server/package.json`, `pnpm-lock.yaml` |
| T4–T8 | 1 | `apps/server/package.json` |
| T4–T11 | 2 | `apps/server/package.json`, `pnpm-lock.yaml` |
| T4–T14 | 2 | `apps/server/package.json`, `pnpm-lock.yaml` |
| T4–T17 | 1 | `apps/server/package.json` |
| T4–T18 | 1 | `pnpm-lock.yaml` |
| T4–T23 | 1 | `pnpm-lock.yaml` |
| T4–T24 | 2 | `apps/server/package.json`, `pnpm-lock.yaml` |
| T5–T6 | 2 | `apps/server/src/game/domain/game.ts`, `apps/server/src/game/domain/errors.ts` |
| T5–T8 | 1 | `apps/server/src/game/domain/game.ts` |
| T5–T9 | 1 | `apps/server/test/` |
| T5–T14 | 1 | `apps/server/test/` |
| T5–T15 | 1 | `apps/server/test/` |
| T5–T16 | 1 | `apps/server/test/` |
| T5–T17 | 1 | `apps/server/test/` |
| T6–T8 | 1 | `apps/server/src/game/domain/game.ts` |
| T7–T8 | 1 | `apps/server/package.json` |
| T7–T11 | 2 | `apps/server/package.json`, `pnpm-lock.yaml` |
| T7–T14 | 2 | `apps/server/package.json`, `pnpm-lock.yaml` |
| T7–T17 | 1 | `apps/server/package.json` |
| T7–T18 | 1 | `pnpm-lock.yaml` |
| T7–T23 | 1 | `pnpm-lock.yaml` |
| T7–T24 | 2 | `apps/server/package.json`, `pnpm-lock.yaml` |
| T8–T11 | 1 | `apps/server/package.json` |
| T8–T14 | 1 | `apps/server/package.json` |
| T8–T17 | 1 | `apps/server/package.json` |
| T8–T23 | 1 | `Makefile` |
| T8–T24 | 2 | `Makefile`, `apps/server/package.json` |
| T9–T11 | 1 | `apps/server/src/shared/events/` |
| T9–T14 | 1 | `apps/server/test/` |
| T9–T15 | 1 | `apps/server/test/` |
| T9–T16 | 2 | `apps/server/src/game/application/get-snapshot.ts`, `apps/server/test/` |
| T9–T17 | 1 | `apps/server/test/` |
| T11–T14 | 2 | `apps/server/package.json`, `pnpm-lock.yaml` |
| T11–T17 | 1 | `apps/server/package.json` |
| T11–T18 | 1 | `pnpm-lock.yaml` |
| T11–T23 | 1 | `pnpm-lock.yaml` |
| T11–T24 | 2 | `apps/server/package.json`, `pnpm-lock.yaml` |
| T14–T15 | 4 | `apps/server/src/game/presentation/game.gateway.ts`, `apps/server/src/game/presentation/dto/`, `apps/server/src/game/presentation/error-mapping.ts`, `apps/server/test/` |
| T14–T16 | 2 | `apps/server/src/game/presentation/game.gateway.ts`, `apps/server/test/` |
| T14–T17 | 2 | `apps/server/test/`, `apps/server/package.json` |
| T14–T18 | 1 | `pnpm-lock.yaml` |
| T14–T23 | 1 | `pnpm-lock.yaml` |
| T14–T24 | 2 | `apps/server/package.json`, `pnpm-lock.yaml` |
| T15–T16 | 2 | `apps/server/src/game/presentation/game.gateway.ts`, `apps/server/test/` |
| T15–T17 | 1 | `apps/server/test/` |
| T16–T17 | 1 | `apps/server/test/` |
| T17–T24 | 1 | `apps/server/package.json` |
| T18–T19 | 1 | `apps/web/test/` |
| T18–T23 | 2 | `apps/web/package.json`, `pnpm-lock.yaml` |
| T18–T24 | 3 | `apps/web/nuxt.config.ts`, `apps/web/package.json`, `pnpm-lock.yaml` |
| T19–T20 | 2 | `apps/web/app/pages/game/[id].vue`, `apps/web/app/components/game/GameScreen.vue` |
| T19–T21 | 2 | `apps/web/app/pages/game/[id].vue`, `apps/web/app/components/game/GameScreen.vue` |
| T19–T22 | 2 | `apps/web/app/pages/game/[id].vue`, `apps/web/app/components/game/GameScreen.vue` |
| T20–T21 | 2 | `apps/web/app/components/game/GameScreen.vue`, `apps/web/app/pages/game/[id].vue` |
| T20–T22 | 2 | `apps/web/app/components/game/GameScreen.vue`, `apps/web/app/pages/game/[id].vue` |
| T21–T22 | 2 | `apps/web/app/components/game/GameScreen.vue`, `apps/web/app/pages/game/[id].vue` |
| T23–T24 | 3 | `apps/web/package.json`, `Makefile`, `pnpm-lock.yaml` |

### Directory entries that contain another task's path (not counted above)

- `apps/server/test/`: T3–T4, T3–T6, T3–T8, T3–T10, T3–T12, T3–T13, T3–T23, T4–T5, T4–T9, T4–T14, T4–T15, T4–T16, T4–T17, T5–T6, T5–T8, T5–T10, T5–T12, T5–T13, T5–T23, T6–T9, T6–T14, T6–T15, T6–T16, T6–T17, T8–T9, T8–T14, T8–T15, T8–T16, T8–T17, T9–T10, T9–T12, T9–T13, T9–T23, T10–T14, T10–T15, T10–T16, T10–T17, T12–T14, T12–T15, T12–T16, T12–T17, T13–T14, T13–T15, T13–T16, T13–T17, T14–T23, T15–T23, T16–T23, T17–T23

### Parallel-safe groups

No two tasks in a group share a `files_touched` entry. This does not mean they can run before their deps: pairs still ordered by `tasks.json` are noted for each group.

1. **T3, T4, T6, T10, T12, T13, T19**
   - Still ordered by deps:
     - T3 before T6 (via T3 → T5 → T6)
     - T3 before T10 (via T3 → T5 → T6 → T8 → T9 → T10)
     - T4 before T6 (via T4 → T5 → T6)
     - T4 before T10 (via T4 → T5 → T6 → T8 → T9 → T10)
     - T6 before T10 (via T6 → T8 → T9 → T10)
   - Directory entry contains the other task's path: T3–T4 (`apps/server/test/`), T3–T6 (`apps/server/test/`), T3–T10 (`apps/server/test/`), T3–T12 (`apps/server/test/`), T3–T13 (`apps/server/test/`).
2. **T5, T7, T20**
   - No pair is ordered by deps.
3. **T8, T9, T18, T21**
   - Still ordered by deps:
     - T8 before T9 (direct dep)
     - T18 before T21 (via T18 → T19 → T21)
   - Directory entry contains the other task's path: T8–T9 (`apps/server/test/`).
4. **T11, T15, T22**
   - No pair is ordered by deps.
5. **T14**
   - Single task, no pairs.
6. **T16, T23**
   - Still ordered by deps:
     - T16 before T23 (via T16 → T17 → T23)
   - Directory entry contains the other task's path: T16–T23 (`apps/server/test/`).
7. **T17**
   - Single task, no pairs.
8. **T24**
   - Single task, no pairs.

## 4. Filtered out by verification

None. No finding ended as rejected.

Two findings got one rejecting vote and were confirmed by a tie-break, so they stay in section 2: T8-F1, T16-F5. Both reasons are quoted there.

### Unresolved findings

None.

## 5. Run stats

| Stage | Agents |
|---|---|
| discover | 1 |
| audit | 22 |
| verify | 18 |
| tiebreak | 2 |
| report | 1 |
| **Total** | **44** (cap 70) |

Output tokens through Stage 2: 273735. This includes the orchestrating session's turn; Stage 3 is not counted. Input tokens are not available to the workflow.
