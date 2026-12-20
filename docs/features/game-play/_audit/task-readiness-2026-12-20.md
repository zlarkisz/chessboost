# Task readiness audit — game-play, T3–T23 (2026-12-20)

Scope: tasks T3–T23 from `docs/features/game-play/tasks/tasks.json`. Each task was audited by one agent and checked by one verifier. Findings with a split vote went to a tiebreaker. A finding counts as confirmed only if it has more confirms than rejects. The confirm count includes the auditor's own vote.

## 1. Summary

Counts are **confirmed findings only**. Rejected findings are listed in section 4.

| Task | deps-tools | dod-not-verifiable | architecture | dependency-graph | high | medium | low | Total | Rejected | Audit failed |
|---|---|---|---|---|---|---|---|---|---|---|
| T3 | 1 | 1 | 0 | 0 | 0 | 2 | 0 | 2 | 0 | no |
| T4 | 0 | 1 | 0 | 0 | 0 | 1 | 0 | 1 | 0 | no |
| T5 | 0 | 2 | 2 | 0 | 0 | 2 | 2 | 4 | 0 | no |
| T6 | 0 | 1 | 1 | 0 | 0 | 2 | 0 | 2 | 1 | no |
| T7 | 2 | 3 | 0 | 0 | 0 | 4 | 1 | 5 | 0 | no |
| T8 | 1 | 2 | 0 | 2 | 1 | 2 | 2 | 5 | 0 | no |
| T9 | 0 | 1 | 1 | 2 | 1 | 2 | 1 | 4 | 0 | no |
| T10 | 0 | 1 | 0 | 1 | 0 | 1 | 1 | 2 | 0 | no |
| T11 | 2 | 1 | 0 | 3 | 3 | 2 | 1 | 6 | 0 | no |
| T12 | 0 | 1 | 0 | 0 | 0 | 0 | 1 | 1 | 0 | no |
| T13 | 0 | 3 | 0 | 0 | 0 | 1 | 2 | 3 | 0 | no |
| T14 | 2 | 2 | 0 | 0 | 1 | 2 | 1 | 4 | 0 | no |
| T15 | 0 | 1 | 0 | 1 | 0 | 1 | 1 | 2 | 1 | no |
| T16 | 1 | 1 | 1 | 1 | 1 | 2 | 1 | 4 | 0 | no |
| T17 | 3 | 1 | 2 | 1 | 1 | 5 | 1 | 7 | 1 | no |
| T18 | 0 | 1 | 0 | 0 | 0 | 1 | 0 | 1 | 0 | no |
| T19 | 1 | 2 | 1 | 1 | 1 | 4 | 0 | 5 | 0 | no |
| T20 | 2 | 1 | 0 | 1 | 3 | 0 | 1 | 4 | 0 | no |
| T21 | 1 | 2 | 0 | 2 | 1 | 3 | 1 | 5 | 0 | no |
| T22 | 1 | 2 | 0 | 1 | 1 | 2 | 1 | 4 | 1 | no |
| T23 | 2 | 4 | 0 | 1 | 3 | 3 | 1 | 7 | 0 | no |
| **Total** | **19** | **34** | **8** | **17** | **17** | **42** | **19** | **78** | **4** | **0** |

No audit failed: every task from T3 to T23 returned results. No finding is unresolved.

Recurring item: every task from T3 to T23 has a confirmed "lint + typecheck clean cannot be fully proven" finding, because the repo has no lint target. That accounts for 21 of the 34 dod-not-verifiable findings.

## 2. Confirmed findings

### T3

#### T3-F1 · dod-not-verifiable · medium
- **Claim:** DoD item 'lint + typecheck clean' cannot be fully proven: the repo has typecheck (make typecheck) but no lint target, script or linter dependency. The same item is left unchecked in T1 and T2 for this reason.
- **Evidence:** docs/features/game-play/tasks/t03-clock-spike.md:41 — "- [ ] lint + typecheck clean"; Makefile:1 — ".PHONY: dev test db-generate migrate arch typecheck" (no lint target); apps/server/package.json:4-11 — scripts block lists dev, test, db:generate, db:migrate, arch, typecheck only (no lint), and devDependencies has no eslint/biome; docs/features/game-play/tasks/t01-server-skeleton.md:37 — "typecheck clean; the repo has no lint target yet."
- **Votes:** confirms 2 / rejects 0
  - verify:T3 (confirmed): t03-clock-spike.md:41 has the unchecked 'lint + typecheck clean' item. The Makefile and the server and root package.json have no lint target, script or linter dependency. T1 and T2 leave the same item unchecked with 'the repo has no lint target yet'.

#### T3-F2 · deps-tools · medium
- **Claim:** Unit tests for the clock cannot live under apps/server/src and still pass `make typecheck`. The server tsconfig restricts global types to node and includes src, so describe/it/expect from @types/jest are unresolved in any *.spec.ts under src/game/domain/clock/. The ts-jest override that adds `jest` types applies only to the Jest transform, not to `tsc --noEmit`. The task does not say where the specs go. Importing `@jest/globals` instead would break `make arch` (domain-no-external, domain-no-unresolvable), because `@jest/globals` is not a direct dependency. The task should either place the specs in apps/server/test/ (outside tsc `include`, the existing convention) or name a tsconfig change (add `jest` to `types`, or a separate tsconfig for specs).
- **Evidence:** apps/server/tsconfig.json:12 — "types": ["node"]; apps/server/tsconfig.json:14 — "include": ["src"]; apps/server/jest.config.ts:9 — "'^.+\\.ts$': ['ts-jest', { tsconfig: { rootDir: '.', types: ['jest'] } }],"; apps/server/package.json:10 — "typecheck": "tsc --noEmit"; apps/server/.dependency-cruiser.cjs:17-26 — dependencyTypes npm, npm-dev, npm-no-pkg, npm-unknown, core are forbidden from src/*/domain/; docs/features/game-play/tasks/t03-clock-spike.md:31 — "**Files:** `apps/server/src/game/domain/clock/`, `apps/server/src/game/domain/ports/time-source.ts`" (no test path named)
- **Votes:** confirms 2 / rejects 0
  - verify:T3 (confirmed): apps/server/tsconfig.json has types:["node"] and include:["src"], so `tsc --noEmit` cannot resolve jest globals in a spec under src. The jest `types` override is ts-jest only (jest.config.ts:9). `@jest/globals` is not a direct dependency, so importing it would trip the domain-no-external and domain-no-unresolvable rules in `make arch`. The existing specs sit in apps/server/test/, and t03 names no test path.

### T4

#### T4-F1 · dod-not-verifiable · medium
- **Claim:** The DoD item 'lint + typecheck clean' cannot be fully proven. Typecheck can be proven with `make typecheck`. No lint target, lint script or linter dependency exists, and T4 does not add one. T1 already recorded the same gap and left the box unchecked.
- **Evidence:** docs/features/game-play/tasks/t04-chess-rules-port.md:38 — "- [ ] lint + typecheck clean". Makefile:1 — ".PHONY: dev test db-generate migrate arch typecheck" (no lint target). apps/server/package.json:4-10 — scripts are dev, test, db:generate, db:migrate, arch, typecheck (no lint). docs/features/game-play/tasks/t01-server-skeleton.md:36 — "- [ ] lint + typecheck clean — typecheck clean; the repo has no lint target yet."
- **Votes:** confirms 2 / rejects 0
  - verify:T4 (confirmed): t04 line 38 has the unchecked item '- [ ] lint + typecheck clean'. Makefile's .PHONY has no lint target. apps/server/package.json has no lint script. grep finds no lint in the Makefile or either package.json, and no eslint/biome/prettier config exists. T4's files_hint adds none (deps are only T1, which recorded the same gap at t01 line 36). `make typecheck` proves only the typecheck half.

### T5

#### T5-F1 · dod-not-verifiable · medium
- **Claim:** The DoD item "lint + typecheck clean" is only half provable. There is no lint target, script or tool anywhere, so lint cannot be proven. T1 and T2 recorded the same gap and left the box unchecked.
- **Evidence:** docs/features/game-play/tasks/t05-game-aggregate-core.md:50 — "- [ ] lint + typecheck clean". Makefile:1 — ".PHONY: dev test db-generate migrate arch typecheck" (no lint target). apps/server/package.json:5-12 — scripts are dev, test, db:generate, db:migrate, arch, typecheck (no lint). apps/server/package.json devDependencies has no eslint or biome. .claude/sdlc.local.md:17 — "cmd_lint: \"\"".
- **Votes:** confirms 2 / rejects 0
  - verify:T5 (confirmed): t05 line 50 has the unchecked 'lint + typecheck clean' box. The Makefile has no lint target, package.json has no lint script or eslint/biome, and cmd_lint is empty. T1 and T2 DoD lines record 'no lint target yet'.

#### T5-F2 · dod-not-verifiable · low
- **Claim:** `make typecheck` does not cover the T5 unit tests when they live in apps/server/test/, which is the only place they can go (see F3). The typecheck covers only `src`, so the typecheck half of the DoD proves nothing about the test files. Only ts-jest diagnostics at test run time catch type errors in them.
- **Evidence:** apps/server/tsconfig.json:14 — "include": ["src"]; apps/server/tsconfig.json:11 — "rootDir": "src"; Makefile:19-20 — "typecheck:\n\tpnpm --filter @chessboost/server typecheck"; apps/server/package.json:11 — "typecheck": "tsc --noEmit".
- **Votes:** confirms 2 / rejects 0
  - verify:T5 (confirmed): tsconfig.json has include ['src'] and rootDir 'src', and the typecheck script is plain 'tsc --noEmit', so files in apps/server/test/ are not typechecked by make typecheck. The only type check on them is ts-jest diagnostics at test time.

#### T5-F3 · architecture · medium
- **Claim:** files_hint lists no test files, and the Notes allow the tests to import `ChessJsRules` from infrastructure. If a spec sits next to the code in `apps/server/src/game/domain/`, `make arch` runs `depcruise src` over it and fails `domain-only-own-domain` (a domain-to-infrastructure import), and likely `domain-no-external` too when chess.js is pulled in. There is no exclusion for spec files. The tests must therefore go in `apps/server/test/` (the roots in jest.config.ts include it), which the task does not say. The DoD line "`make arch` is green" depends on this.
- **Evidence:** docs/features/game-play/tasks/t05-game-aggregate-core.md:54 — "Tests may use `ChessJsRules` (T4) as the port implementation. That is a test-only import."; docs/features/game-play/tasks/t05-game-aggregate-core.md:7 — files_hint has only game.ts, end-reason.ts, material.ts, errors.ts. apps/server/.dependency-cruiser.cjs:37-41 — "name: 'domain-only-own-domain' ... from: { path: '^src/([^/]+)/domain/' }, to: { path: '^src/', pathNot: '^src/$1/domain/' }"; apps/server/package.json:9 — "arch": "depcruise src --config .dependency-cruiser.cjs".
- **Votes:** confirms 2 / rejects 0
  - verify:T5 (confirmed): files_hint lists no tests, and the Notes allow ChessJsRules in tests. 'depcruise src' has no spec exclusion, so a spec in src/game/domain importing infrastructure breaks domain-only-own-domain. The existing specs are in apps/server/test/, and jest roots include it. The 'likely domain-no-external' part is speculative but does not change the verdict.

#### T5-F4 · architecture · low
- **Claim:** The typed errors and the end reasons must be redefined inside `domain/` (`errors.ts`, `end-reason.ts`), because the domain cannot import `@chessboost/contracts`, where `ErrorCode` and `EndReason` already exist. The task does not say so. The `game.*` codes can drift between the two copies, and no check ties them together (the T2 contract check only covers the contracts package). An implementer who imports the contracts types into `domain/` would break `make arch`.
- **Evidence:** docs/features/game-play/tasks/t05-game-aggregate-core.md:29 — "Typed errors (`NotYourTurn`, `IllegalMove`, `GameOver`, …) matching the events.md codes."; packages/contracts/src/index.ts:22 — "| 'game.not_your_turn'"; packages/contracts/src/index.ts:5 — "export type EndReason ="; apps/server/.dependency-cruiser.cjs:20 — "name: 'domain-no-external'" (npm and workspace packages are forbidden in domain); docs/features/game-play/tasks/t02-shared-contracts-package.md:44 — "`domain` imports nothing external".
- **Votes:** confirms 2 / rejects 0
  - verify:T5 (confirmed): Contracts ErrorCode and EndReason exist (index.ts:5,22). _epic.md:118 and t02:44 forbid domain importing npm packages or @chessboost/contracts, and domain-no-external enforces it. T5 lists domain errors.ts and end-reason.ts without saying so, and no task adds a drift check (T14 only maps domain errors to acks).

### T6

#### T6-F1 · dod-not-verifiable · medium
- **Claim:** The DoD item 'lint + typecheck clean' cannot be fully proven. Typecheck has a command (make typecheck). No lint script, make target or linter dependency exists anywhere in the repo, and no task adds one.
- **Evidence:** docs/features/game-play/tasks/t06-game-aggregate-offers.md:42 — "- [ ] lint + typecheck clean". apps/server/package.json:4-10 — scripts are only "dev", "test", "db:generate", "db:migrate", "arch", "typecheck" (no "lint"); devDependencies at lines 12-22 have no eslint or biome. Makefile:1 — ".PHONY: dev test db-generate migrate arch typecheck" (no lint target). docs/features/game-play/tasks/t01-server-skeleton.md:37 — "typecheck clean; the repo has no lint target yet."
- **Votes:** confirms 2 / rejects 0
  - verify:T6 (confirmed): t06:42 has the DoD item. apps/server/package.json has no lint script and no eslint or biome dependency. The Makefile has no lint target. t01:37 and t02:38 say the repo has no lint target yet. No task adds one.

#### T6-F2 · architecture · medium
- **Claim:** T6 requires unit tests but names no test file or location, and files_hint lists only production files. Tests need a ChessRules implementation to reach the state 'both sides made a first half-move'. T5's note says that is ChessJsRules from infrastructure, a test-only import. If the spec sits under src/game/domain/, `make arch` fails. depcruise scans all of `src` with no spec exclusion, and the domain-only-own-domain rule forbids domain files from importing infrastructure. The spec must go under apps/server/test/ (jest roots include it, depcruise does not scan it) or use an in-domain fake port.
- **Evidence:** apps/server/package.json:9 — "arch": "depcruise src --config .dependency-cruiser.cjs". apps/server/.dependency-cruiser.cjs:41 — "to: { path: '^src/', pathNot: '^src/$1/domain/' }," (rule domain-only-own-domain, from '^src/([^/]+)/domain/'). The same file's options (lines 101-107) have no exclude for spec files. apps/server/jest.config.ts — "roots: ['<rootDir>/src', '<rootDir>/test']". docs/features/game-play/tasks/t05-game-aggregate-core.md:54 — "Tests may use `ChessJsRules` (T4) as the port implementation. That is a test-only import.". docs/features/game-play/tasks/t06-game-aggregate-offers.md:7 — files_hint has only game.ts and draw-offer.ts.
- **Votes:** confirms 2 / rejects 0
  - verify:T6 (confirmed): t06 names no test file location. depcruise runs on `src` with no spec exclusion, and domain-only-own-domain forbids domain files from importing infrastructure. T5's note allows ChessJsRules in tests. Existing specs live in apps/server/test/, which depcruise does not scan, so the risk is real but avoidable.

### T7

#### T7-F1 · deps-tools · medium
- **Claim:** The task says to install "the PostgreSQL driver" but names no package. drizzle-orm, drizzle-kit and any driver are all absent from the server manifest. If the driver is `pg`, the typecheck gate also needs `@types/pg`, and the task does not name that either. drizzle-kit migrate needs the driver installed to connect.
- **Evidence:** docs/features/game-play/tasks/t07-drizzle-schema-and-generated-migration.md:23 — "Install `drizzle-orm`, `drizzle-kit` and the PostgreSQL driver. Add `drizzle.config.ts`."; apps/server/package.json:23-30 — the "dependencies" block holds only @chessboost/contracts, @nestjs/common, @nestjs/core, @nestjs/platform-node, reflect-metadata and rxjs, with no drizzle-orm or driver; apps/server/package.json:12-22 — the "devDependencies" block has no drizzle-kit and no @types/pg.
- **Votes:** confirms 2 / rejects 0
  - verify:T7 (confirmed): t07 line 23 says only "the PostgreSQL driver" with no package name. apps/server/package.json has no drizzle-orm, drizzle-kit, driver or @types/pg. T7 depends only on T1, and no other task delivers them.

#### T7-F2 · deps-tools · medium
- **Claim:** `make migrate` and `make db-generate` need DATABASE_URL, but nothing in the repo loads `.env` into the process. The Makefile does not export it. The server scripts call `drizzle-kit` bare. `main.ts` reads process.env with no loader. The DoD item "make migrate succeeds on an empty database" therefore depends on an env-loading mechanism (dotenv, `process.loadEnvFile`, `--env-file`, or a Makefile include) that the task does not name. The task only says the variable name comes from .env.example.
- **Evidence:** Makefile:13-14 — "migrate:\n\tpnpm --filter @chessboost/server db:migrate" (no `include .env` or `export`); apps/server/package.json:8 — "db:migrate": "drizzle-kit migrate" (no --env-file); apps/server/src/main.ts:6 — "const port = Number(process.env.SERVER_PORT ?? 3000);" (no loader anywhere under apps/server/src); .env.example — "DATABASE_URL="; t07 task file:24 — "Connection module (Drizzle + pool; the `DATABASE_URL` name comes from `.env.example`)."
- **Votes:** confirms 2 / rejects 0
  - verify:T7 (confirmed): A grep of Makefile, package.json files and src finds no dotenv, loadEnvFile, --env-file, ConfigModule or `include .env`. `drizzle-kit migrate` is called bare, and the task only says the DATABASE_URL name comes from .env.example, so no env-loading mechanism is named.

#### T7-F3 · dod-not-verifiable · medium
- **Claim:** The DoD item "lint + typecheck clean" cannot be fully proved. The repo has no lint target and no linter dependency. Only typecheck exists. T1 recorded the same gap and left the box unchecked.
- **Evidence:** docs/features/game-play/tasks/t07-drizzle-schema-and-generated-migration.md:39 — "- [ ] lint + typecheck clean"; Makefile:1 — ".PHONY: dev test db-generate migrate arch typecheck" (no lint); apps/server/package.json:4-11 — scripts are dev, test, db:generate, db:migrate, arch and typecheck, with no lint script; docs/features/game-play/tasks/t01-server-skeleton.md:39 — "typecheck clean; the repo has no lint target yet."
- **Votes:** confirms 2 / rejects 0
  - verify:T7 (confirmed): The Makefile and server scripts have no lint target or linter dependency, and no task in the tasks folder adds one. t07 line 39 has the lint DoD. t01 records the same gap, but the quote is at t01 line 37, not 39, which is a minor citation slip.

#### T7-F4 · dod-not-verifiable · medium
- **Claim:** The DoD item "make migrate succeeds on an empty database, and a second run is a no-op" needs a running, empty PostgreSQL. No make target starts Postgres alone or resets it. The only target that starts it is `make dev`, which then also runs `pnpm -r --parallel dev` in the foreground. CLAUDE.md forbids calling docker compose directly. So the "empty database" precondition and the "second run" check have no sanctioned command.
- **Evidence:** Makefile:3-5 — "dev:\n\tdocker compose up -d --wait postgres\n\tpnpm -r --parallel dev"; Makefile:13-14 — migrate is the only DB target besides db-generate, with no db-up or db-reset target; CLAUDE.md (Commands) — "Always use make targets ... don't call drizzle-kit, depcruise, jest or docker compose directly."; docker-compose.yml — the `pgdata` named volume persists data, so "empty" is not guaranteed on a reused machine; t07 task file:37 — "`make migrate` succeeds on an empty database, and a second run is a no-op."
- **Votes:** confirms 2 / rejects 0
  - verify:T7 (confirmed): The only Makefile target that starts Postgres is `dev`, which then runs the foreground `pnpm -r --parallel dev`. There is no db-up or db-reset target, CLAUDE.md forbids calling docker compose directly, and the `pgdata` volume persists, so the empty-database and second-run checks have no sanctioned command.

#### T7-F5 · dod-not-verifiable · low
- **Claim:** `make typecheck` cannot prove that the new `apps/server/drizzle.config.ts` is clean. The tsconfig includes only `src`, with rootDir `src`, so a config file at the server package root is outside the typecheck. depcruise runs on `src` only, so it does not scan the file either. The "typecheck clean" DoD therefore covers connection.ts and the schema files but not the drizzle config.
- **Evidence:** apps/server/tsconfig.json — "rootDir": "src" and "include": ["src"]; apps/server/package.json:9-10 — "arch": "depcruise src --config .dependency-cruiser.cjs", "typecheck": "tsc --noEmit"; t07 task file:7 — files_hint lists "apps/server/drizzle.config.ts".
- **Votes:** confirms 2 / rejects 0
  - verify:T7 (confirmed): tsconfig has rootDir "src" and include ["src"], so apps/server/drizzle.config.ts is outside `tsc --noEmit`. The arch script runs depcruise on `src` only, so neither check covers the config file.

### T8

#### T8-F1 · dod-not-verifiable · medium
- **Claim:** The DoD item 'lint + typecheck clean' cannot be fully proved. The repo has no lint target, and T8 adds none. Only the typecheck half is runnable (make typecheck).
- **Evidence:** docs/features/game-play/tasks/t08-drizzle-game-repository.md:46 — "- [ ] lint + typecheck clean". Makefile:1 — ".PHONY: dev test db-generate migrate arch typecheck" (no lint target). apps/server/package.json scripts block lists dev, test, db:generate, db:migrate, arch and typecheck, and nothing lint-related. docs/features/game-play/tasks/t01-server-skeleton.md:37 — "typecheck clean; the repo has no lint target yet." No task in T8's deps (T6, T7) adds one.
- **Votes:** confirms 2 / rejects 0
  - verify:T8 (confirmed): Makefile and apps/server/package.json have no lint target. T1 and T2 say 'the repo has no lint target yet'. No task from T1 to T23 adds one (grep finds only the DoD lines), so only the typecheck half is provable.

#### T8-F2 · dod-not-verifiable · high
- **Claim:** The DoD requires integration tests on a 'test database' whose connection variable is 'named in .env.example'. .env.example names no test-database variable, only the single DATABASE_URL, which is the dev database that make dev starts. Nothing in the repo gives the jest run a DATABASE_URL either: jest.config.ts and the test script load no env file, there is no dotenv dependency, and the server package.json has no env-file flag. The task forbids reading .env. 'make test' does not start postgres or apply migrations. Nothing isolates or truncates the test data from the dev data. The test-database source is therefore undefined, and the DoD cannot be proved by an existing command.
- **Evidence:** docs/features/game-play/tasks/t08-drizzle-game-repository.md:50 — "The test database comes from a variable named in `.env.example`. Never read `.env`." .env.example:5 — "DATABASE_URL=" (the only DB connection variable; no TEST_* or separate test DB). apps/server/package.json — "test": "NODE_OPTIONS=--experimental-vm-modules jest" (no env loading; no dotenv in dependencies). Makefile:7-8 — "test:\n\tpnpm -r test" (does not run docker compose or migrate; only 'dev' starts postgres, at Makefile:4 \"docker compose up -d --wait postgres\"). T7 file t07-drizzle-schema-and-generated-migration.md:24 only says 'the DATABASE_URL name comes from .env.example' for the connection module.
- **Votes:** confirms 2 / rejects 0
  - verify:T8 (confirmed): .env.example has only DATABASE_URL and no test-database variable. jest.config.ts and the test script load no env file, and make test does not start postgres or migrate. T8's note 'test database comes from a variable named in .env.example' therefore has nothing to point at.

#### T8-F3 · dependency-graph · medium
- **Claim:** The repository must rebuild a Game aggregate from DB rows on load and read its state on save (position, clocks, draw flags, version, end reason). Neither T5 nor T6 promises a restore/rehydrate factory or a state accessor. T5's 'What' lists only creation from pairing data, and T8's files_hint does not include domain/game.ts. Either T5/T6 (the deps) or T8 must be amended to add this. As written, the load-and-save round-trip of 'every column' has no API to use.
- **Evidence:** docs/features/game-play/tasks/t05-game-aggregate-core.md:23 — "Create a game from pairing data: players snapshot (id, nickname, rating?), colours, time control, status `active`, the start position." T8 files_hint (t08-drizzle-game-repository.md:35) — "**Files:** `apps/server/src/game/domain/ports/game-repository.ts`, `apps/server/src/game/infrastructure/drizzle-game-repository.ts`". A grep of t05/t06 for restore, rehydrate or snapshot finds only the creation-time players snapshot.
- **Votes:** confirms 2 / rejects 0
  - verify:T8 (confirmed): T5 lists creation from pairing data only, and T6 adds offers. Neither promises a rehydrate factory or a state accessor, and a grep of t05-t07 finds none. T8 must load a Game from rows, and its files_hint omits domain/game.ts.

#### T8-F4 · dependency-graph · low
- **Claim:** T8 needs domain types that no dep creates: a RematchOffer type, the typed PlayerHasActiveGame error and a version-conflict error. The rematch domain arrives only in T16, which comes after T8. T5's errors.ts is scoped to the events.md game error codes. T8's files_hint lists only the port and the repository, so the location of these types is unspecified (presumably inside the port file or a new domain file). Also, the 'duplicate commandId returns the original outcome' wording has no backing column: game_commands stores only (game_id, command_id, created_at), so only 'was it already processed' can be returned.
- **Evidence:** docs/features/game-play/tasks/t08-drizzle-game-repository.md:29 — "A PK violation becomes a typed `PlayerHasActiveGame`." t05-game-aggregate-core.md:32 — "Typed errors (`NotYourTurn`, `IllegalMove`, `GameOver`, …) matching the events.md codes." t16-rematch-slice.md:23 — "`OfferRematch`, `AcceptRematch`, `CloseRematch`" (the rematch slice is in T16). docs/features/game-play/data-model.md (game_commands) — "| `created_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | |" (no outcome column) versus t08:28 "returns the original outcome".
- **Votes:** confirms 2 / rejects 0
  - verify:T8 (confirmed): No dep creates a PlayerHasActiveGame or version-conflict type, or a RematchOffer type. The rematch slice is T16, and T5's errors.ts follows the events.md codes. game_commands has only game_id, command_id and created_at, with no outcome column. data-model.md says a repeat returns ok with the current snapshot, which conflicts with 'original outcome'.

#### T8-F5 · deps-tools · low
- **Claim:** rematch_offers.id must be an app-generated UUID v7. The repo ADR says the generator sits behind a port in application, and sad.md names IdGenerator/UuidV7IdGenerator. No task (T1-T17) creates the IdGenerator port or adds a uuid v7 package, and none is in apps/server/package.json. T8's integration tests need valid ids for games, offers and commandIds. They can use crypto.randomUUID (v4) in tests, but the production id source is unowned. The task should state whether the caller passes the ids in.
- **Evidence:** apps/server/package.json dependencies block — "@chessboost/contracts", "@nestjs/common", "@nestjs/core", "@nestjs/platform-node", "reflect-metadata", "rxjs" (no uuid library). docs/adr/0003-uuid-v7-for-entity-ids.md — "A small UUID v7 generator (library or helper) is needed in the application layer until PostgreSQL 18; it sits behind a port". docs/features/game-play/sad.md:183 — "UuidV7IdGenerator, EventPublisher adapter". A grep of tasks t01-t17 for IdGenerator or uuid finds no task that creates it.
- **Votes:** confirms 2 / rejects 0
  - verify:T8 (confirmed): apps/server/package.json has no uuid library. No task creates IdGenerator or UuidV7IdGenerator, although sad.md:177-183 names them. Only T18 mentions UUIDs, and that is the client's crypto.randomUUID. So the production source of rematch_offers ids is unowned.

### T9

#### T9-F1 · dod-not-verifiable · medium
- **Claim:** The DoD item 'lint + typecheck clean' cannot be proven for lint. No lint script or make target exists, and no task adds one. T1 and T2 narrowed the same line to 'typecheck clean; the repo has no lint target yet'. T9 kept the unqualified wording. Typecheck is only provable via `pnpm --filter @chessboost/server typecheck`, because the Makefile `typecheck` target covers the server only.
- **Evidence:** docs/features/game-play/tasks/t09-command-pipeline.md:41 — "- [ ] lint + typecheck clean"; Makefile:1 — ".PHONY: dev test db-generate migrate arch typecheck" (no lint target; lines 16-20 hold only arch and typecheck); apps/server/package.json:9-10 — "arch": "depcruise src --config .dependency-cruiser.cjs", "typecheck": "tsc --noEmit" (no lint script); docs/features/game-play/tasks/t02-shared-contracts-package.md:38 — "- [ ] lint + typecheck clean — typecheck clean; the repo has no lint target yet."
- **Votes:** confirms 2 / rejects 0
  - verify:T9 (confirmed): t09:41 says 'lint + typecheck clean' without qualification. The Makefile and the package.json files have no lint target or script, and no eslint or biome config exists. No task adds one. T1 (line 37) and T2 (line 38) both narrowed the same line to 'the repo has no lint target yet'.

#### T9-F2 · dependency-graph · high
- **Claim:** T9 must hand events to the `EventPublisher` port, but that port is created in T11, and T11 depends on T9. T9 deps list only T8. T9 cannot declare T11 as a dep, because that would be a cycle. T9's files_hint does not include the port file or a stub for it, so T9 either cannot compile or has to invent the port that T11 owns. The task needs either the port moved into T9's files_hint (T11 then only adds the in-process adapter) or an explicit statement that T9 uses a local stub.
- **Evidence:** docs/features/game-play/tasks/t09-command-pipeline.md:28 — "after commit: notify a `GameBroadcaster` port (implemented by the gateway in T14) and hand the events to the publisher (T11)."; t09-command-pipeline.md:5 — "deps: [\"T8\"]"; docs/features/game-play/tasks/t11-integration-events-and-game-creation.md:5 — "deps: [\"T9\"]"; t11-integration-events-and-game-creation.md:24 — "`EventPublisher` port in `application` (see the [sad §5](../sad.md) override note) and the in-process adapter."; t11 files_hint (line 7) — "apps/server/src/game/application/event-publisher.ts"
- **Votes:** confirms 2 / rejects 0
  - verify:T9 (confirmed): t09:28 requires handing events to the publisher (T11), but only T11 creates the EventPublisher port (t11:24, files_hint event-publisher.ts). T9's deps are only T8 and T11's deps are T9, so T9 cannot depend on T11. No task from T3 to T8 provides the port, and T9's files_hint omits it.

#### T9-F3 · architecture · medium
- **Claim:** The `GameBroadcaster` port is unplaced and may conflict with the layer rules. The task does not name a file for it. The sad override note says every port other than `EventPublisher` stays in `domain/`. The `domain-only-own-domain` rule bans `domain/` from importing `application/`. T9 makes the snapshot read model application-level, so a port in `domain/ports/` cannot carry that read model as a payload. It can only take domain types or ids, and the gateway would then call `GetSnapshot` itself. Alternatively the port goes in `application/` like `EventPublisher`. The task must pick one placement and add the file to files_hint, which currently lists neither `domain/ports/game-broadcaster.ts` nor an application file for it.
- **Evidence:** docs/features/game-play/sad.md:167 — "All other ports stay in `domain`."; apps/server/.dependency-cruiser.cjs:37-41 — "name: 'domain-only-own-domain' ... from: { path: '^src/([^/]+)/domain/' }, to: { path: '^src/', pathNot: '^src/$1/domain/' }"; docs/features/game-play/tasks/t09-command-pipeline.md:45 — "The snapshot read model is application-level."; t09-command-pipeline.md:7 — "files_hint: [\"apps/server/src/game/application/command-queue/\", \"apps/server/src/game/application/make-half-move.ts\", \"apps/server/src/game/application/get-snapshot.ts\"]"
- **Votes:** confirms 2 / rejects 0
  - verify:T9 (confirmed): GameBroadcaster appears only in t09:28 and t14:30, and no files_hint places it. sad.md:167 keeps all ports except EventPublisher in domain/. The domain-only-own-domain rule (.dependency-cruiser.cjs:37-41) bans domain/ from importing application/, and t09:45 makes the snapshot read model application-level. A domain port therefore cannot carry the snapshot, so the placement is ambiguous.

#### T9-F4 · dependency-graph · low
- **Claim:** The DoD requires 'an in-memory repository' and a fake `TimeSource`. No task's files_hint creates an in-memory `GameRepository`: T8 builds only the Drizzle one, and T3 supplies only the `TimeSource` port. T9's files_hint lists no test or fake files, so the in-memory repository and the application tests must be created inside T9. They need test-only paths added to files_hint, for example under `apps/server/test/`. No new package is needed.
- **Evidence:** docs/features/game-play/tasks/t09-command-pipeline.md:36 — "- [ ] Application tests with a fake `TimeSource` and an in-memory repository pass for:"; docs/features/game-play/tasks/t08-drizzle-game-repository.md:7 — "files_hint: [\"apps/server/src/game/domain/ports/game-repository.ts\", \"apps/server/src/game/infrastructure/drizzle-game-repository.ts\"]"; docs/features/game-play/tasks/t03-clock-spike.md:28 — "`TimeSource` port (abstract class)."
- **Votes:** confirms 2 / rejects 0
  - verify:T9 (confirmed): t09:36 requires an in-memory repository. T8's files_hint covers only the port and the Drizzle repository. The grep for in-memory or InMemory across tasks finds no task that creates one except the unrelated T12 PresenceRegistry. T9's files_hint lists no test or fake files. TimeSource comes from T3 (t03:28), so it exists.

### T10

#### T10-F1 · dod-not-verifiable · medium
- **Claim:** T10's DoD requires "lint clean", but the repo has no lint target or linter. Only the typecheck half can be run (make typecheck). T1 and T2 handled this by stating "the repo has no lint target yet"; T10 does not.
- **Evidence:** docs/features/game-play/tasks/t10-timer-service.md:40 — "- [ ] lint + typecheck clean"; Makefile:1 — ".PHONY: dev test db-generate migrate arch typecheck" (no lint target); apps/server/package.json:4-11 — scripts are dev, test, db:generate, db:migrate, arch, typecheck (no lint); no eslint/biome in devDependencies. Precedent: docs/features/game-play/tasks/t02-shared-contracts-package.md:38 — "typecheck clean; the repo has no lint target yet."
- **Votes:** confirms 2 / rejects 0
  - verify:T10 (confirmed): t10-timer-service.md:40 says "lint + typecheck clean". The Makefile (.PHONY has only dev test db-generate migrate arch typecheck) and apps/server/package.json have no lint script or linter. T1 and T2 (t01:37, t02:38) added "the repo has no lint target yet" and T10 does not.

#### T10-F2 · dependency-graph · low
- **Claim:** The 5 s safety sweep is specified (ADR-0004 (b), data-model) as a query for active games whose deadline is already past, backed by idx_games_active_turn_started_at. The only GameRepository read T10's dep chain promises for this is listActive(), described as "for boot". T10's files_hint does not include game-repository.ts or drizzle-game-repository.ts, so the task either has to load and filter every active game in memory every 5 s, or it silently needs a new repository method. That would mean editing T8's port and adapter files, which are outside T10's files_hint.
- **Evidence:** docs/features/game-play/tasks/t08-drizzle-game-repository.md:33 — "- `listActive()` for boot."; docs/features/game-play/adr/0004-deadline-clock-with-per-game-timer-rearmed-on-boot.md — "(b) Safety sweep every 5 s queries active games whose deadline is in the past and enqueues a time check for each"; docs/features/game-play/data-model.md:181 — "5 s safety sweep for active games past their deadline (ADR-0004 (b))"; docs/features/game-play/tasks/t10-timer-service.md:27 — "A safety sweep every 5 s catches any overdue active game and logs WARN.". Nothing in T8 provides an overdue-games query.
- **Votes:** confirms 2 / rejects 1 (resolved by tiebreak)
  - verify:T10 (rejected): The facts are right: T8 only promises listActive() "for boot", and files_hint omits the repository files. But the conclusion does not follow. The sweep can use listActive() and check each game's deadline in domain code, which stays O(active games), as the data-model.md:181 index rationale expects. The deadline depends on remaining time and turn_started_at, which is domain logic, and the repo rules keep the DB as dumb storage. No task or document requires an overdue-games SQL query, so a new port method is not needed.
  - tiebreak1:T10 (confirmed): All quotes check out (t08:33 listActive() for boot; ADR-0004 (b); data-model.md:181; t10:27). T8 and T9 add no overdue-games query, and T10 files_hint omits game-repository.ts and drizzle-game-repository.ts. So the sweep must filter listActive() in memory or add a method outside T10's files.

### T11

#### T11-F1 · deps-tools · high
- **Claim:** T11 must generate a new UUID v7 game id (and games.id is app-generated per repo ADR 0003), but no installed package and no task provides an IdGenerator port, a UuidV7IdGenerator or a uuid library. T11 files_hint does not name one, and no other task (T1-T17) mentions IdGenerator or uuid.
- **Evidence:** docs/features/game-play/sad.md:177 — "TimeSource, GameScheduler, IdGenerator" and sad.md:183 — "UuidV7IdGenerator, EventPublisher adapter" (planned). docs/adr/0003-uuid-v7-for-entity-ids.md:28 — "A small UUID v7 generator (library or helper) is needed in the application layer until PostgreSQL 18; it sits behind a port". docs/features/game-play/tasks/t05-game-aggregate-core.md:23 — "Create a game from pairing data: players snapshot (id, nickname, rating?), colours, time control, status `active`, the start position." (no id source). apps/server/package.json:23-30 — the dependencies block lists only @chessboost/contracts, @nestjs/common, @nestjs/core, @nestjs/platform-node, reflect-metadata, rxjs; no uuid package. Grep for IdGenerator/uuidv7 in docs/features/game-play/tasks/*.md returns nothing. Fix: T11 (or an earlier task) adds the IdGenerator port in domain, a UuidV7IdGenerator in infrastructure, and the library (or helper) to apps/server/package.json and pnpm-lock.yaml.
- **Votes:** confirms 2 / rejects 0
  - verify:T11 (confirmed): sad.md:177,183 plans IdGenerator and UuidV7IdGenerator. ADR 0003 requires a generator behind a port. apps/server/package.json has no uuid package. No T1-T17 task mentions IdGenerator or uuid (only t18 has crypto.randomUUID). T5's creation step names no id source.

#### T11-F2 · dependency-graph · high
- **Claim:** T11 arms the abort timer after the creation commit, but its deps list only T9. The timer service and the GameScheduler port are produced by T10, which is not a dependency of T11. T9 only offers an 'arm hook for the pipeline', not a way to arm a timer for a game created outside the pipeline.
- **Evidence:** docs/features/game-play/tasks/t11-integration-events-and-game-creation.md:28 — "after commit, arm the abort timer (the window starts at creation, AC-32) and publish `GameStarted`."; t11:5 — `deps: ["T9"]`. docs/features/game-play/tasks/t10-timer-service.md:23 — "`GameScheduler` port + `NodeTimerScheduler`." and t10:5 — `deps: ["T9"]`. t09-command-pipeline.md:30 — "Arm hook for the timer (T10)." T17 lists both: `deps: ["T10", "T11", "T15", "T16"]`. Fix: add T10 to T11 deps, or state that T11 only calls a hook/port that T9 defines and that T17 binds.
- **Votes:** confirms 2 / rejects 0
  - verify:T11 (confirmed): T11 deps are only T9. T11:28 arms the abort timer after creation. The GameScheduler port and timer service come from T10, which depends on T9 and is not a T11 dependency. T9 only has an 'Arm hook for the timer (T10)', and T17 lists both T10 and T11.

#### T11-F3 · dependency-graph · high
- **Claim:** The dependency between T9 and T11 is inverted. T9 must hand events to the publisher that T11 creates (event-publisher.ts, shared/events), yet T11 is blocked by T9. T11 also has to change the T9 pipeline (make-half-move.ts / command-queue) to publish MoveMade and GameEnded, but those files are not in T11 files_hint. T11 also cannot cover the abort/GameEnded cases through the paths that exist at its time. Timeout and abort belong to T10 and cancel/resign/draw to T15, and neither is a T11 dependency.
- **Evidence:** docs/features/game-play/tasks/t09-command-pipeline.md:28 — "after commit: notify a `GameBroadcaster` port (implemented by the gateway in T14) and hand the events to the publisher (T11)."; t09 files_hint (line 7) has no event-publisher file. t11-integration-events-and-game-creation.md:30 — "Publish `MoveMade` after each accepted half-move. Publish `GameEnded` once per game end, never for an abort (AC-34)."; t11:7 — files_hint lists only shared/events, event-publisher.ts, create-game-from-pairing.ts, in-process-event-publisher.ts. t11 DoD — "an aborted game publishes no `GameEnded`;". t10-timer-service.md:39 — "an expired abort window aborts the game." and t15-resign-cancel-draw-slice.md:36 — "cancel → aborted with no result." Fix: make T9 define the EventPublisher port (or move it before T9), add the pipeline files to T11 files_hint, and say whether the abort/GameEnded tests are domain-level or wait for T10/T15.
- **Votes:** confirms 2 / rejects 0
  - verify:T11 (confirmed): T9:28 hands events to 'the publisher (T11)' while T11 depends on T9, so the dependency is inverted. T11:30 adds MoveMade and GameEnded publishing, which means editing the T9 pipeline, but the T9 pipeline files are not in T11 files_hint. The abort/GameEnded DoD relies on T10 abort and T15 cancel, and neither is a T11 dependency.

#### T11-F4 · dependency-graph · medium
- **Claim:** T11 says every unique violation becomes GameNotStarted, but the contract separates two violations. A duplicate matchId (uq_games_match_id) must be ignored with no event, and only the player_active_games PK violation becomes GameNotStarted. T8, the dependency that supplies the repository, types only the PK violation, so T11 has no typed signal for a duplicate matchId and no DoD test covers idempotency by matchId.
- **Evidence:** docs/features/game-play/tasks/t11-integration-events-and-game-creation.md:29 — "A unique violation → `GameNotStarted { matchId, reason }`." vs docs/features/game-play/contracts/events.md:231 — "duplicate `matchId` → ignored, no event; a player already has an active game → `GameNotStarted`" and events.md:284 — `reason` is `"player_has_active_game"`. docs/features/game-play/tasks/t08-drizzle-game-repository.md:29 — "A PK violation becomes a typed `PlayerHasActiveGame`." (no typed duplicate-match error). Fix: T8 (or T11) adds a typed duplicate-match result, and T11 gets a DoD test for it.
- **Votes:** confirms 2 / rejects 0
  - verify:T11 (confirmed): T11:29 maps any unique violation to GameNotStarted. events.md says a duplicate matchId is ignored with no event, and only the player_active_games PK violation gives GameNotStarted. T8:29 types only PlayerHasActiveGame. No T11 DoD item covers idempotency by matchId.

#### T11-F5 · dod-not-verifiable · medium
- **Claim:** The DoD item 'lint + typecheck clean' has no lint command. The repo has no lint target or script, so only the typecheck half can be proved, and only for the server (make typecheck runs the server package).
- **Evidence:** Makefile:1 — ".PHONY: dev test db-generate migrate arch typecheck" (no lint); apps/server/package.json:4-11 — scripts are dev, test, db:generate, db:migrate, arch, typecheck (no lint); packages/contracts/package.json:12-14 — only "typecheck". t11-integration-events-and-game-creation.md:43 — "- [ ] lint + typecheck clean". The same gap is recorded in t01-server-skeleton.md — "typecheck clean; the repo has no lint target yet." Fix: drop 'lint' from the DoD, or add a lint tool and make target in a named task.
- **Votes:** confirms 2 / rejects 0
  - verify:T11 (confirmed): The Makefile has no lint target, and the server and contracts package.json files have no lint script. The grep for 'lint' in the Makefile and package.json files found nothing, so the DoD item 'lint + typecheck clean' cannot be proved by lint. Typecheck covers only the server.

#### T11-F6 · deps-tools · low
- **Claim:** The task never says how the in-process bus is built or how the MatchCreated handler is subscribed. The EventPublisher port is publish-only, and no subscribe API or handler file is in files_hint. ADR-0006 and events.md suggest @nestjs/event-emitter ('e.g.'), which is not installed, and T11 does not say to add it or to use Node's EventEmitter. The 'a throwing consumer does not fail the action' DoD needs a concrete bus with async, isolated handlers.
- **Evidence:** docs/features/game-play/adr/0006-in-process-event-bus-published-after-commit.md:30 — "one in-memory implementation (e.g. `@nestjs/event-emitter`)"; apps/server/package.json:23-30 — the dependencies block has no @nestjs/event-emitter; t11-integration-events-and-game-creation.md:24 — "`EventPublisher` port in `application` ... and the in-process adapter."; docs/features/game-play/sad.md:181 — "MatchCreated handler, EventPublisher port" listed in application, but no such file is in t11:7 files_hint. Fix: name the mechanism (and add the package plus lockfile change if it is the Nest one) and add the handler file to files_hint.
- **Votes:** confirms 2 / rejects 0
  - verify:T11 (confirmed): ADR-0006:30 only suggests '@nestjs/event-emitter' (e.g.), and that package is not in apps/server/package.json. T11 says only 'in-process adapter', with no subscribe API or handler file. T11 files_hint lists only the publisher adapter and create-game-from-pairing, so the mechanism and the MatchCreated subscription are unspecified.

### T12

#### T12-F1 · dod-not-verifiable · low
- **Claim:** The DoD item "lint + typecheck clean" is only half provable. `make typecheck` exists (server `tsc --noEmit`), but the repo has no lint target, no ESLint or Biome dependency and no lint script. No existing command can prove "lint clean". T1 hit the same gap and left the item unchecked with the note "the repo has no lint target yet".
- **Evidence:** docs/features/game-play/tasks/t12-presence-registry.md:37 — "- [ ] lint + typecheck clean". Makefile:1 — ".PHONY: dev test db-generate migrate arch typecheck" (no lint target). apps/server/package.json:4-10 — scripts are dev, test, db:generate, db:migrate, arch and typecheck only; there is no lint script and no eslint or biome in devDependencies. docs/features/game-play/tasks/t01-server-skeleton.md:36 — "- [ ] lint + typecheck clean — typecheck clean; the repo has no lint target yet."
- **Votes:** confirms 2 / rejects 0
  - verify:T12 (confirmed): t12-presence-registry.md:37 has the unchecked item '- [ ] lint + typecheck clean'. Makefile:1 .PHONY lists only dev test db-generate migrate arch typecheck. apps/server/package.json has a typecheck script (tsc --noEmit) but no lint script and no eslint or biome dependency. There are no eslint or biome config files in the repo root, and tasks.json has no 'lint' entry, so no dependency task promises a lint target. t01-server-skeleton.md:36 has the same unchecked item with the note that the repo has no lint target yet.

### T13

#### T13-F1 · dod-not-verifiable · medium
- **Claim:** The DoD item 'lint + typecheck clean' has only a typecheck half. The repo has no lint target, so the lint half cannot be proved by any command. The typecheck half is provable with make typecheck.
- **Evidence:** docs/features/game-play/tasks/t13-current-person-adapters.md:36 — "- [ ] lint + typecheck clean". Makefile:1 — ".PHONY: dev test db-generate migrate arch typecheck" (no lint target). apps/server/package.json scripts block (dev, test, db:generate, db:migrate, arch, typecheck) has no "lint" script and there is no eslint or biome devDependency. docs/features/game-play/tasks/t01-nestjs-bootstrap-jest.md:46 — "- [ ] lint + typecheck clean — typecheck clean; the repo has no lint target yet."
- **Votes:** confirms 2 / rejects 0
  - verify:T13 (confirmed): The Makefile has no lint target and apps/server/package.json has no lint script or linter devDependency. T13:37 still lists 'lint + typecheck clean'. T1 and T2 already note 'the repo has no lint target yet', and no task in T13's deps adds one. Only the typecheck half can be proved, with make typecheck.

#### T13-F2 · dod-not-verifiable · low
- **Claim:** ADR-0008 says the dev adapter is disabled outside make dev. T13's DoD and What only test refusal when NODE_ENV=production. Nothing sets NODE_ENV: make dev runs 'pnpm -r --parallel dev' (nest start --watch), and .env.example and docker-compose.yml do not mention it. If NODE_ENV is unset, the dev adapter binds. An unset NODE_ENV on the public NAS address would then trust a self-declared identity. No existing command or test proves the 'only in make dev' guarantee.
- **Evidence:** docs/features/game-play/adr/0008-cloudflare-access-identity-until-auth-feature.md — "Local development uses a dev-only adapter, disabled outside `make dev`." docs/features/game-play/tasks/t13-current-person-adapters.md:30 — "the dev adapter throws when bound with `NODE_ENV=production`." Makefile — "dev:\n\tdocker compose up -d --wait postgres\n\tpnpm -r --parallel dev" (no NODE_ENV set). apps/server/package.json — "dev": "nest start --watch".
- **Votes:** confirms 2 / rejects 0
  - verify:T13 (confirmed): Grep finds no NODE_ENV in the Makefile, package.json, .env.example or docker-compose.yml. ADR-0008 says the adapter is 'disabled outside make dev', and test-plan.md:199 says it 'refuses to start outside development'. T13 only tests refusal when NODE_ENV=production, so an unset NODE_ENV would bind it. Nothing proves the stated guarantee.

#### T13-F3 · dod-not-verifiable · low
- **Claim:** The dev adapter's identity contract is unspecified. The task does not say where in the handshake the local session presents the player id (which header, auth field or query parameter), what shape the domain-level handshake input has, or how the id is validated. The DoD tests 'a handshake with a dev identity' cannot be written without inventing that contract. The domain port also cannot import socket.io or contracts types, because of the domain-no-external rule. It needs its own plain handshake type, and the task does not mention this.
- **Evidence:** docs/features/game-play/tasks/t13-current-person-adapters.md:25 — "resolves the player id the local session presents;". Line 23 — "`CurrentPerson` port: resolve a player id from the handshake, or report the connection as unauthenticated." apps/server/.dependency-cruiser.cjs — "name: 'domain-no-external'" (npm, npm-no-pkg and core deps are forbidden from src/*/domain/).
- **Votes:** confirms 2 / rejects 0
  - verify:T13 (confirmed): T13:25 only says 'resolves the player id the local session presents', with no header, field or shape defined. contracts/events.md says the handshake carries 'no client-chosen identity', which conflicts with a dev adapter that reads a presented id. The domain-no-external rule bars socket.io and contracts types from the domain port, so a plain handshake type is needed and the task doesn't mention it.

### T14

#### T14-F1 · deps-tools · high
- **Claim:** The DoD requires integration tests written with `socket.io-client`, but the package is not installed and the install bullet does not name it. It names only the three server packages. Without it the tests cannot run, and `make test` has no way to exercise the gateway.
- **Evidence:** docs/features/game-play/tasks/t14-game-gateway-core.md:38 — "- [ ] Integration tests with `socket.io-client` against a Nest test app pass for:"; docs/features/game-play/tasks/t14-game-gateway-core.md:23 — "- Install `@nestjs/websockets`, `@nestjs/platform-socket.io` and `socket.io`."; apps/server/package.json:12-22 (devDependencies: @nestjs/cli, @nestjs/testing, @types/jest, @types/node, dependency-cruiser, jest, ts-jest, ts-node, typescript) — no `socket.io-client`. The Socket.IO packages are in none of the three lists.
- **Votes:** confirms 2 / rejects 0
  - verify:T14 (confirmed): t14:38 requires socket.io-client tests but the install bullet (t14:23) lists only three server packages. apps/server/package.json and node_modules have no socket.io packages. T18 installs socket.io-client for the web app only, it is not in T14's deps, and it runs later.

#### T14-F2 · deps-tools · medium
- **Claim:** The task requires DTO validation that rejects unknown fields with `game.invalid_message`, and it places DTOs in `presentation/dto/`. It does not say how validation is done. Nest's usual route is `ValidationPipe` with `forbidNonWhitelisted`, which needs `class-validator` and `class-transformer`. Neither is installed or named. If validation is hand-written instead, the task should say so.
- **Evidence:** docs/features/game-play/tasks/t14-game-gateway-core.md:28 — "- DTO validation: an unknown field → `game.invalid_message`."; apps/server/package.json:23-30 (dependencies: @chessboost/contracts, @nestjs/common, @nestjs/core, @nestjs/platform-node, reflect-metadata, rxjs) — no `class-validator` or `class-transformer`. The only runtime list in `@chessboost/contracts` is `ERROR_CODES`, with no validators (packages/contracts/src/index.ts).
- **Votes:** confirms 2 / rejects 0
  - verify:T14 (confirmed): t14:28 requires unknown-field rejection but names no validation library. apps/server/package.json has no class-validator or class-transformer. events.md:295 says no validator exists and the library is chosen in implement-tasks. No dependency task delivers one.

#### T14-F3 · dod-not-verifiable · medium
- **Claim:** The DoD item "lint + typecheck clean" cannot be fully proved. The repo has no lint target: no make target, no package script, no eslint dependency and no eslint config. Typecheck can be proved, with the gap in F4. T1 and T2 recorded the same gap.
- **Evidence:** Makefile:1 — ".PHONY: dev test db-generate migrate arch typecheck" (no `lint`); apps/server/package.json:4-11 (scripts: dev, test, db:generate, db:migrate, arch, typecheck) — no lint script; docs/features/game-play/tasks/t14-game-gateway-core.md:44 — "- [ ] lint + typecheck clean"; docs/features/game-play/tasks/t01-server-skeleton.md:37 — "typecheck clean; the repo has no lint target yet."
- **Votes:** confirms 2 / rejects 0
  - verify:T14 (confirmed): There is no lint make target or package script, and no eslint.config or .eslintrc outside node_modules. eslint appears in node_modules only transitively through the web toolchain (vite-plugin-checker) and is not declared anywhere. T1 and T2 recorded the same gap (t01:37, t02:38).

#### T14-F4 · dod-not-verifiable · low
- **Claim:** `make typecheck` runs `tsc --noEmit` with `include: ["src"]` and `rootDir: src`. The integration tests are the main DoD artifact, and the repo's server tests live in `apps/server/test/`. Tests placed there are not type-checked by the typecheck target, so "typecheck clean" proves nothing about them. The task does not say where the tests go.
- **Evidence:** apps/server/tsconfig.json:14 — "\"include\": [\"src\"]"; apps/server/package.json:10 — "\"typecheck\": \"tsc --noEmit\""; Makefile:19-20 — "typecheck:\n\tpnpm --filter @chessboost/server typecheck"; existing server tests are apps/server/test/app.bootstrap.spec.ts and apps/server/test/app.module.spec.ts.
- **Votes:** confirms 2 / rejects 0
  - verify:T14 (confirmed): apps/server/tsconfig.json has include ["src"] and rootDir src, and the typecheck script is plain tsc --noEmit. Existing tests live in apps/server/test/ (jest roots src and test), so make typecheck never covers them. t14 does not say where the tests go.

### T15

#### T15-F1 · dod-not-verifiable · medium
- **Claim:** DoD item "lint + typecheck clean" cannot be proven for the lint half. The repo has no lint target, no lint script in any package, no eslint dependency and no make target. Only typecheck exists (`make typecheck`, server only). T1 and T2 already qualified this item with 'the repo has no lint target yet', but T15 repeats it unqualified and no earlier task in T15's chain adds a lint target.
- **Evidence:** docs/features/game-play/tasks/t15-resign-cancel-draw-slice.md:37 — "- [ ] lint + typecheck clean"; Makefile:1 — ".PHONY: dev test db-generate migrate arch typecheck" (no lint); apps/server/package.json:4-11 — scripts are dev, test, db:generate, db:migrate, arch, typecheck (no lint); docs/features/game-play/tasks/t01-server-skeleton.md:37 — "- [ ] lint + typecheck clean — typecheck clean; the repo has no lint target yet."
- **Votes:** confirms 2 / rejects 0
  - verify:T15 (confirmed): The quotes check out. t15:37 says "lint + typecheck clean" with no qualifier. The Makefile and apps/server/package.json have only typecheck, with no lint target, script or eslint dependency. T1 and T2 qualify the same item, and no task in T15's chain adds lint.

#### T15-F3 · dependency-graph · low
- **Claim:** T15's `What` requires "DTOs and error mapping" for the 5 handlers and the new error codes (`game.not_started`, `game.cancel_not_allowed`, `game.draw_offer_blocked` with `retryAfter`, `game.no_offer`). The DTO folder and `error-mapping.ts` belong to T14. T15's files_hint lists only `game.gateway.ts` in presentation, so it omits `presentation/dto/` and `presentation/error-mapping.ts`. The dependency on T14 is correct, because T14 creates those files. The risk is that the file list understates what T15 modifies.
- **Evidence:** docs/features/game-play/tasks/t15-resign-cancel-draw-slice.md:24 — "- The 5 gateway handlers with DTOs and error mapping."; docs/features/game-play/tasks/t15-resign-cancel-draw-slice.md:26 — "**Files:** `apps/server/src/game/application/resign.ts`, `apps/server/src/game/application/cancel-game.ts`, `apps/server/src/game/application/draw.ts`, `apps/server/src/game/presentation/game.gateway.ts`"; docs/features/game-play/tasks/t14-game-gateway-core.md:42 — "**Files:** `apps/server/src/game/presentation/game.gateway.ts`, `apps/server/src/game/presentation/dto/`, `apps/server/src/game/presentation/error-mapping.ts`"
- **Votes:** confirms 2 / rejects 0
  - verify:T15 (confirmed): t15:24 requires "DTOs and error mapping" for the 5 handlers. t15:26 lists only game.gateway.ts under presentation. t14:42 shows dto/ and error-mapping.ts are T14's files, so T15 modifies them but doesn't list them. The T14 dependency is correct and the finding is low severity.

### T16

#### T16-F1 · dod-not-verifiable · medium
- **Claim:** The DoD item 'lint + typecheck clean' cannot be proven for the lint half. The repo has no lint script or make target, and no task adds one. Typecheck is provable with `make typecheck`, but only for the server.
- **Evidence:** apps/server/package.json:4-10 — the scripts block is "dev", "test", "db:generate", "db:migrate", "arch", "typecheck"; no "lint" entry. Makefile:1 — ".PHONY: dev test db-generate migrate arch typecheck"; no lint target. The root package.json scripts are dev/test/migrate/arch only. No eslint or biome appears in any package.json devDependencies. grep of docs/features/game-play/tasks/*.md for 'lint' finds only the bare phrase 'lint + typecheck clean' and no task that installs a linter. t16-rematch-slice.md:44 — "- [ ] lint + typecheck clean".
- **Votes:** confirms 2 / rejects 0
  - verify:T16 (confirmed): No lint script, make target or linter dependency exists, and no task adds one; T1/T2 DoD already note 'the repo has no lint target yet', so the lint half of t16:44 cannot be proven.

#### T16-F2 · deps-tools · high
- **Claim:** The DoD requires socket integration tests, which need a Socket.IO client (`socket.io-client`) as a server devDependency. The task does not name it. T14's What installs only the server-side packages, and the only task that installs `socket.io-client` is T18, for the web app.
- **Evidence:** t16-rematch-slice.md:37 — "- [ ] Socket integration tests pass for:". apps/server/package.json:12-22 — the devDependencies block has @nestjs/testing, jest and ts-jest but no socket.io-client. t14-game-gateway-core.md:23 — "- Install `@nestjs/websockets`, `@nestjs/platform-socket.io` and `socket.io`." (no client), although t14:38 says "Integration tests with `socket.io-client` against a Nest test app pass for:". t18-use-game-composable.md:23 — "- Install `socket.io-client`." (web only). Nothing installs it for apps/server, so T14 and T16 both depend on an unnamed install.
- **Votes:** confirms 2 / rejects 1 (resolved by tiebreak)
  - verify:T16 (rejected): T14 is in T16's deps and its DoD (t14:38) requires integration tests with socket.io-client, so T14 must deliver that devDependency; T16 reuses the same harness. The missing install line is T14's wording gap, not an undelivered tool for T16, and 'high' is overstated.
  - tiebreak1:T16 (confirmed): t16:37 requires socket integration tests, but apps/server/package.json has no socket.io-client. T14:23 installs only server packages, and T14:38 uses the client without installing it. Only T18:23 installs it, for the web app. No T16 dependency delivers it for the server.
- **Note:** the matching T15-F2 (same gap, same reasoning) was rejected 1–2, so the two tiebreaks reached opposite verdicts on the same underlying issue. Both trace back to T14-F1, which is confirmed.

#### T16-F3 · architecture · medium
- **Claim:** The rematch rules have no home in the domain layer. The sad puts rematch offers in the Game aggregate, but T5 and T6 cover only game core, resign, cancel and draw offers. T16's files_hint is application and presentation only, so ended-only offers, one offer per game, no-offer handling, offer closing and the rematch_not_allowed / opponent_offline / no_offer errors would end up as business rules in `application/rematch/`. Nothing in T16 says which layer holds them. The snapshot fields `rematchOfferedBy` / `rematchGameId` also need `application/get-snapshot.ts` (T9) and the presentation mapping, and neither is in files_hint.
- **Evidence:** docs/features/game-play/sad.md:174 — "├── domain/          Game aggregate (position, clocks, draw/rematch offers, status, game-end precedence),". t06-game-aggregate-offers.md:7 — files_hint ["apps/server/src/game/domain/game.ts", "apps/server/src/game/domain/draw-offer.ts"], and its What lists only resign/cancel/offerDraw/acceptDraw/declineDraw. t16-rematch-slice.md:7 — files_hint ["apps/server/src/game/application/rematch/", "apps/server/src/game/presentation/game.gateway.ts"]. t16-rematch-slice.md:24 — "An offer is allowed only on an ended game, otherwise `game.rematch_not_allowed`.". t16-rematch-slice.md:30 — "The snapshot fills `rematchOfferedBy` / `rematchGameId`.". t09-command-pipeline.md:29 — "the rematch fields stay null until T16". .claude/rules/server-architecture.md:12 — domain is the home of rules, while `application` is only use cases.
- **Votes:** confirms 2 / rejects 0
  - verify:T16 (confirmed): sad.md:175 puts draw/rematch offers in the domain Game aggregate, but T5/T6 contain no rematch behaviour (grep finds none) and T16 files_hint is application/presentation only, so the rematch rules have no assigned domain home; get-snapshot.ts (T9, 'rematch fields stay null until T16') is also absent from files_hint.

#### T16-F4 · dependency-graph · low
- **Claim:** T16 deps list only T11 and T14. The task arms the abort timer after the commit, which is T10's TimerService, and T10 is not in the deps. T11 has the same gap, because it arms the timer but depends only on T9. T16 edits game.gateway.ts, which T15 also edits. T15 is not in the deps and is ordered only by the lane note.
- **Evidence:** t16-rematch-slice.md:5 — "deps: [\"T11\", \"T14\"]". t16-rematch-slice.md:29 — "after commit: `GameStarted` and arm the abort timer.". t10-timer-service.md:5 — "deps: [\"T9\"]", and t10:23 — "`GameScheduler` port + `NodeTimerScheduler`.". t09-command-pipeline.md:31 — "Arm hook for the timer (T10).". t11-integration-events-and-game-creation.md:5 — "deps: [\"T9\"]", and t11:28 — "after commit, arm the abort timer". t16-rematch-slice.md:48 — "Runs after T15 in the `game.gateway.ts` lane.". tasks.json T16 deps — ["T11","T14"], with no T15 entry.
- **Votes:** confirms 2 / rejects 0
  - verify:T16 (confirmed): T16 arms the abort timer (t16:29) but T10 (TimerService/GameScheduler, deps T9) is not in T16's deps or reachable through T11 (T9), T14 (T2,T9,T12,T13); T15 edits the same game.gateway.ts and is ordered only by the t16:48 lane note.

### T17

#### T17-F1 · architecture · high
- **Claim:** The CLI in match/presentation must publish MatchCreated through shared/events, but dependency-cruiser forbids presentation from importing shared/. The match application layer that should do the publishing is not in files_hint. The EventPublisher port and in-process adapter that T11 builds live in game (application and infrastructure), and match cannot import them (no-cross-bc). So match has no allowed way to reach the bus within the listed files, and make arch would fail or force an unlisted match/application use case with its own publisher port.
- **Evidence:** docs/features/game-play/tasks/t17-module-wiring-and-pairing-cli.md:28 — "publishes `MatchCreated` through `shared/events`"; apps/server/.dependency-cruiser.cjs:62 — "to: { path: '^src/($1/infrastructure/|infrastructure/|shared/)' }" (rule presentation-via-application); t17 files_hint (tasks.json) lists only game.module.ts, app.module.ts, match.module.ts and match/presentation/create-pairing.cli.ts, with no match/application file; t11-integration-events-and-game-creation.md:7 — files_hint "apps/server/src/game/application/event-publisher.ts", "apps/server/src/game/infrastructure/in-process-event-publisher.ts" (both in game, so unusable from match).
- **Votes:** confirms 2 / rejects 0
  - verify:T17 (confirmed): The presentation-via-application rule (.dependency-cruiser.cjs:62) forbids presentation from importing shared/. T11's EventPublisher is in game and no-cross-bc blocks match from using it. T17's files_hint has no match/application file.

#### T17-F2 · architecture · medium
- **Claim:** The bus is in-process, but the CLI is a separate process (container exec, no HTTP/WS endpoint). A MatchCreated published in the CLI process never reaches the running server's handlers. The game would be created only if the CLI process boots its own game handlers against PostgreSQL. In that case the abort timer and the GameStarted publish happen in the CLI process, not the server, so the abort window relies on the 5 s sweep. The task does not say how the CLI process is composed, so "a game both players can join" has no defined mechanism.
- **Evidence:** docs/features/game-play/adr/0006-in-process-event-bus-published-after-commit.md — "All contexts run in one Nest process and the stack has no broker"; t17-module-wiring-and-pairing-cli.md:26 — "runs inside the server container only;"; t17:29 — "exposes no HTTP or WebSocket endpoint."; t11-integration-events-and-game-creation.md:24 — "`EventPublisher` port in `application` ... and the in-process adapter."
- **Votes:** confirms 2 / rejects 0
  - verify:T17 (confirmed): ADR-0006 describes an in-process bus in one Nest process. T17 and sad §5 describe the CLI as run inside the container with no endpoint, and never say how it reaches the server's handlers. The CLI process composition is undefined.

#### T17-F3 · deps-tools · medium
- **Claim:** No command can run the CLI. The server package has no script for it, the Makefile has no target, and package.json is not in files_hint. There is also no server container (compose defines only postgres, with no Dockerfile), although the task says the CLI "runs inside the server container only". Project rules also forbid calling tools directly, so the DoD item "create-pairing creates a game" has no sanctioned invocation.
- **Evidence:** apps/server/package.json:4-11 — scripts block has only "dev", "test", "db:generate", "db:migrate", "arch", "typecheck" (no cli/create-pairing); Makefile:1 — ".PHONY: dev test db-generate migrate arch typecheck" (no pairing target); docker-compose.yml:2 — "postgres:" is the only service; t17-module-wiring-and-pairing-cli.md:26 — "runs inside the server container only;".
- **Votes:** confirms 2 / rejects 0
  - verify:T17 (confirmed): apps/server/package.json has no cli script, the Makefile has no pairing target, and docker-compose.yml defines only postgres. package.json and the Makefile are not in files_hint, and no other task adds them.

#### T17-F4 · dependency-graph · medium
- **Claim:** The CLI "reads nicknames from the allowlist mapping", but that mapping is not built by any T17 dep. T13 ships only the dev adapter, with no mapping. The Cloudflare allowlist mapping is in the deferred T13-CF, which is not in tasks.json. .env.example has no variable for it. The CLI has no nickname source, and T17 does not name one.
- **Evidence:** t17-module-wiring-and-pairing-cli.md:27 — "reads nicknames from the allowlist mapping;"; docs/features/game-play/tasks/deferred/cf-access-adapter.md:29 — "maps the email to a player id through an allowlist mapping (config variable names in `.env.example`)." (status: deferred); t13-current-person-adapters.md — dev adapter "resolves the player id the local session presents" (no mapping); .env.example — lists POSTGRES_*, DATABASE_URL, SERVER_PORT, NUXT_PUBLIC_WS_URL, and no allowlist variable.
- **Votes:** confirms 2 / rejects 0
  - verify:T17 (confirmed): The only allowlist mapping is in deferred/cf-access-adapter.md, which is not in tasks.json. T13 ships only the dev adapter. .env.example has no allowlist variable. T17 does not name a nickname source.

#### T17-F5 · deps-tools · medium
- **Claim:** The DoD item "both players can game:join" can only be proven with a socket client, and no task installs one for the server. T14 installs only the server-side socket packages, yet its own DoD uses socket.io-client. apps/server devDependencies lack it, and apps/web does not have it either. T17 inherits the gap and does not name the package.
- **Evidence:** t17-module-wiring-and-pairing-cli.md:37 — "`create-pairing` creates a game that both players can `game:join`."; t14-game-gateway-core.md — "Install `@nestjs/websockets`, `@nestjs/platform-socket.io` and `socket.io`." vs DoD "Integration tests with `socket.io-client` against a Nest test app"; apps/server/package.json:12-30 — devDependencies/dependencies contain no "socket.io-client".
- **Votes:** confirms 2 / rejects 0
  - verify:T17 (confirmed): T14 lists only @nestjs/websockets, @nestjs/platform-socket.io and socket.io for install, yet its DoD uses socket.io-client. T18 installs it only for the web app, and apps/server/package.json lacks it. No task installs it for the server.

#### T17-F6 · dod-not-verifiable · medium
- **Claim:** The "lint clean" half of the DoD cannot be proven by any existing command, because the repo has no lint script or make target and no task adds one.
- **Evidence:** t17-module-wiring-and-pairing-cli.md:39 — "- [ ] lint + typecheck clean"; Makefile:1 — ".PHONY: dev test db-generate migrate arch typecheck" (no lint); apps/server/package.json:10 — "\"typecheck\": \"tsc --noEmit\"" is the last script, with no lint script (grep for "lint" in Makefile and the server, contracts and root package.json returns nothing); t01-server-skeleton.md — "lint + typecheck clean — typecheck clean; the repo has no lint target yet."
- **Votes:** confirms 2 / rejects 0
  - verify:T17 (confirmed): grep finds no lint script in the root, server or contracts package.json or in the Makefile. T1 and T2 state 'the repo has no lint target yet', and no task adds one.

#### T17-F7 · deps-tools · low
- **Claim:** The boot test with an overdue game runs against real PostgreSQL only if it uses the test database. The T8 note says the test database name comes from a variable in .env.example, but .env.example holds only DATABASE_URL and no test-database variable. No task adds one. If the boot test uses a real DB, it has no isolated database. If it uses an in-memory repository, it only repeats T10's restart test and does not prove that OnApplicationBootstrap is wired.
- **Evidence:** t17-module-wiring-and-pairing-cli.md:38 — "A boot test with an overdue game ends it exactly once."; t08-drizzle-game-repository.md:50 — "The test database comes from a variable named in `.env.example`."; .env.example — POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DB, POSTGRES_PORT, DATABASE_URL, SERVER_PORT, NUXT_PUBLIC_WS_URL (no test-database variable).
- **Votes:** confirms 2 / rejects 0
  - verify:T17 (confirmed): T8 says the test database name comes from a variable in .env.example. That file holds only POSTGRES_*, DATABASE_URL, SERVER_PORT and NUXT_PUBLIC_WS_URL, and no task adds a test-database variable.

### T18

#### T18-F1 · dod-not-verifiable · medium
- **Claim:** The DoD item "lint + typecheck clean" has no lint command that can prove it. The repo has no lint target in the Makefile, the root package.json or any package.json, and T18 does not add one. T1 and T2 handled the same gap by narrowing the item to "typecheck clean; the repo has no lint target yet". T18 does not.
- **Evidence:** docs/features/game-play/tasks/t18-use-game-composable.md:44 — "- [ ] lint + typecheck clean". apps/web/package.json:6-7 — "dev": "nuxt dev", "build": "nuxt build" (no lint script; no eslint in dependencies or devDependencies). Makefile:1 — ".PHONY: dev test db-generate migrate arch typecheck" (no lint target). docs/features/game-play/tasks/t02-shared-contracts-package.md:38 — "lint + typecheck clean — typecheck clean; the repo has no lint target yet."
- **Votes:** confirms 2 / rejects 0
  - verify:T18 (confirmed): t18 line 44 has the bare "lint + typecheck clean". There is no lint script in any package.json and no eslint or biome dependency. The Makefile has no lint target, and its typecheck target covers only the server. No task adds lint. T1 and T2 (t01 line 37, t02 line 38) narrowed this item to typecheck only, and T18 did not.

### T19

#### T19-F1 · deps-tools · high
- **Claim:** The DoD requires component tests that mount the page and components (skeleton, offline marker, abort countdown). Nothing in the repo installs a Vue component-test toolchain, and neither T19 nor T18 names one. Mounting needs @vue/test-utils and a DOM environment (happy-dom or jsdom). Compiling .vue files and resolving the ~ and @ aliases also needs @vitejs/plugin-vue, or @nuxt/test-utils, which is also what provides Nuxt auto-imports such as useRoute and useHead that the page will use. T18 only says 'vitest, unless plan-tests chooses otherwise'. pnpm's strict node_modules does not expose Nuxt's internal vue plugin to apps/web.
- **Evidence:** apps/web/package.json:23-28 — "devDependencies": { "@tailwindcss/vite": "^4.3.4", "tailwindcss": "^4.3.4", "typescript": "^6.0.3", "vue-tsc": "^3.3.14" } (no vitest, @vue/test-utils, happy-dom, jsdom, @vitejs/plugin-vue or @nuxt/test-utils). docs/features/game-play/tasks/t18-use-game-composable.md:23 — "Add a web test runner (vitest, unless plan-tests chooses otherwise) and `test` / `typecheck` scripts." docs/features/game-play/test-plan.md:24 — "Render in a component harness with a fake real-time connection; assert rendered output and emitted actions, no full app boot." docs/features/game-play/tasks/t19-game-page-and-snapshot-mapping.md:38 — "Component tests pass:" (no package named).
- **Votes:** confirms 2 / rejects 0
  - verify:T19 (confirmed): apps/web/package.json has no vitest, @vue/test-utils, DOM env, plugin-vue or @nuxt/test-utils. T18:23 only says 'vitest, unless plan-tests chooses otherwise', and neither T18 nor T19 names a component toolchain, yet T19's DoD needs mounted component tests.

#### T19-F2 · dod-not-verifiable · medium
- **Claim:** The DoD item 'lint + typecheck clean' has no lint command. The repo has no lint target, script or config in the root package.json, the Makefile, apps/web or apps/server. T19 omits the note that T1 and T2 carry ('the repo has no lint target yet'), and no task before T19 adds a linter.
- **Evidence:** Makefile:1 — ".PHONY: dev test db-generate migrate arch typecheck" (no lint target). apps/web/package.json:5-8 — "scripts": { "dev": "nuxt dev", "build": "nuxt build" } (no lint script). docs/features/game-play/tasks/t19-game-page-and-snapshot-mapping.md:43 — "- [ ] lint + typecheck clean". Compare docs/features/game-play/tasks/t02-shared-contracts-package.md:38 — "typecheck clean; the repo has no lint target yet."
- **Votes:** confirms 2 / rejects 0
  - verify:T19 (confirmed): The Makefile, the root package.json and apps/web/package.json have no lint target or script, and no task adds one. T1 and T2 carry the 'no lint target yet' note, but T19:43 has a bare 'lint + typecheck clean'.

#### T19-F3 · dod-not-verifiable · medium
- **Claim:** 'Typecheck is green' (listed twice in the DoD) cannot be run through the make target that CLAUDE.md requires for web code. `make typecheck` covers only @chessboost/server. T18 adds a web `typecheck` script, but its files_hint omits the Makefile. apps/web/package.json has no such script today. The web typecheck also needs the generated .nuxt/tsconfig.*.json references, which are not committed.
- **Evidence:** Makefile:19-20 — "typecheck:\n\tpnpm --filter @chessboost/server typecheck". apps/web/package.json:5-8 — "scripts": { "dev": "nuxt dev", "build": "nuxt build" }. apps/web/tsconfig.json:4 — "{ \"path\": \"./.nuxt/tsconfig.app.json\" }". docs/features/game-play/tasks/t18-use-game-composable.md:7 — files_hint: ["apps/web/app/composables/useGame.ts", "apps/web/vitest.config.ts", "apps/web/nuxt.config.ts"]. CLAUDE.md — "Always use make targets (see `Makefile`)".
- **Votes:** confirms 2 / rejects 0
  - verify:T19 (confirmed): Makefile `typecheck` runs only @chessboost/server. apps/web/package.json has no typecheck script, and T18's files_hint omits the Makefile. .nuxt/ is gitignored, so the tsconfig.app.json reference only resolves after a nuxt prepare.

#### T19-F4 · dependency-graph · medium
- **Claim:** T19 depends on web data that its only dep, T18, does not promise. (a) 'Board orientation from `you`': `you` is not in GameSnapshot, only in JoinAckOk. T18 says state comes from `game:snapshot` and does not say useGame exposes `you`. (b) AC-31 presence changes arrive as a separate `game:presence` push. T18 does not subscribe to it, so the offline marker would only update when a full snapshot arrives. (c) The not-found state for `game.not_found` needs useGame to expose the rejected join ack error, and T18 does not mention it. The dep graph does not cover these, and T19's files_hint does not include useGame.ts.
- **Evidence:** packages/contracts/src/index.ts:130-132 — "export interface JoinAckOk extends AckOk {\n  you: Color;" (GameSnapshot at :100-115 has no `you`). packages/contracts/src/index.ts:172-173 — "'game:snapshot': (snapshot: GameSnapshot) => void;\n  'game:presence': (push: PresencePush) => void;". docs/features/game-play/tasks/t18-use-game-composable.md:26 — "connect and `game:join`; state comes from `game:snapshot`;" (no `you`, `game:presence` or join-error exposure). docs/features/game-play/tasks/t19-game-page-and-snapshot-mapping.md:28 — "board orientation from `you`;" and :30 — "A not-found state for `game.not_found`."
- **Votes:** confirms 2 / rejects 0
  - verify:T19 (confirmed): `you` is only on JoinAckOk, not GameSnapshot. T18 mentions neither `you`, the `game:presence` push nor join-error exposure. PresencePush is a separate server event (contracts index.ts:150,172).

#### T19-F5 · architecture · medium
- **Claim:** The 'What' needs changes to files that are not in files_hint. 'MoveList is hidden' needs an edit to GameScreen.vue, because GameScreen renders MoveList unconditionally. Presence markers and the abort countdown in place of the main clock need new PlayerClock props, and GameScreen is the only place that passes props to PlayerClock. GameScreen also reads `player.rating` through PlayerClock, so the optional rating touches every consumer. The 'What' also lists `abortRemainingMs`, but says GameView gets only 'an optional rating and presence'. ClockState has no abort field. The file list is incomplete, and the later task T21 also edits GameScreen.vue.
- **Evidence:** apps/web/app/components/game/GameScreen.vue:61 — "<MoveList class=\"min-h-0 flex-1 [grid-area:moves]\" :moves=\"game.moves\" :ply-count=\"game.plyCount\" />". apps/web/app/components/game/GameScreen.vue:23-30 — "<PlayerClock ... :running=\"game.clock.running === top.color\" :low-time-ms=\"game.clock.lowTimeMs\" />". apps/web/app/types/game.ts:43-48 — "export interface ClockState {\n  whiteMs: number\n  blackMs: number\n  running: Color | null\n  lowTimeMs: number" (no abort field). apps/web/app/types/game.ts:50-54 — "rating: number" (required). docs/features/game-play/tasks/t19-game-page-and-snapshot-mapping.md:33 — "**Files:** `apps/web/app/pages/game/[id].vue`, `apps/web/app/lib/snapshot-to-view.ts`, `apps/web/app/types/game.ts`, `apps/web/app/components/game/PlayerClock.vue`".
- **Votes:** confirms 2 / rejects 0
  - verify:T19 (confirmed): GameScreen.vue:61 renders MoveList unconditionally and passes props to PlayerClock only at :23-30,:44-50. T19 files_hint omits GameScreen, and T21 also edits it. Player.rating is required (types/game.ts), and the web ClockState has no abort field though the contract Clock has abortRemainingMs.

### T20

#### T20-F1 · deps-tools · high
- **Claim:** T20's DoD needs Vue component tests (mount GameBoard/PromotionPicker, click/drag, assert emitted events, spy on audio), but no component-test tooling (@vue/test-utils, a DOM environment such as happy-dom/jsdom) is installed, and neither T20 nor its dep chain (T19, T18) names it. T18 only adds 'a web test runner (vitest...)'. T19 also expects component tests without naming the harness, so the gap is not covered by a dep.
- **Evidence:** apps/web/package.json:23-28 — "devDependencies": { "@tailwindcss/vite": "^4.3.4", "tailwindcss": "^4.3.4", "typescript": "^6.0.3", "vue-tsc": "^3.3.14" } (no vitest, @vue/test-utils, happy-dom or jsdom); docs/features/game-play/tasks/t18-use-game-composable.md:23 — "Add a web test runner (vitest, unless plan-tests chooses otherwise) and `test` / `typecheck` scripts." (no Vue test-utils or DOM env); docs/features/game-play/test-plan.md:24 — "Render in a component harness with a fake real-time connection; assert rendered output and emitted actions, no full app boot." (harness not named)
- **Votes:** confirms 2 / rejects 0
  - verify:T20 (confirmed): apps/web/package.json has no vitest, @vue/test-utils, happy-dom or jsdom. The only test-tooling mention in docs is T18:23 ('vitest, unless plan-tests chooses otherwise'). test-plan.md:24 says 'component harness' without naming one, and no dep task installs a Vue mounting library or DOM environment.

#### T20-F2 · dod-not-verifiable · high
- **Claim:** The DoD item 'lint + typecheck clean' has no lint command. No lint script, make target or linter dependency exists in the repo, and no dep task adds one. A web typecheck is only promised by T18 as a package script; the make target 'typecheck' runs the server only.
- **Evidence:** Makefile:1 — ".PHONY: dev test db-generate migrate arch typecheck" (no lint target); Makefile:19-20 — "typecheck:\n\tpnpm --filter @chessboost/server typecheck" (server only); apps/web/package.json:5-8 — "scripts": { "dev": "nuxt dev", "build": "nuxt build" } (no lint, test or typecheck); docs/architecture-map.md:63 — "Formatting / lint: none configured."; docs/features/game-play/tasks/t20-board-moves-and-promotion.md:38 — "- [ ] lint + typecheck clean"
- **Votes:** confirms 2 / rejects 0
  - verify:T20 (confirmed): The Makefile has no lint target, and its typecheck runs the server only. apps/web/package.json has only dev and build scripts, and architecture-map.md:63 says lint is 'none configured'. T1 and T2 mark this DoD item as 'the repo has no lint target yet', and no dep task adds a linter. T18 adds only the web typecheck script.
- **Note:** the same lint gap is rated medium in most other tasks. The high rating here is the auditor's and was kept as reported.

#### T20-F3 · dependency-graph · high
- **Claim:** T20 says GameBoard sends half-moves through useGame.move(uci) and shows a rollback on a rejected ack, and Notes says GameScreen.vue is not touched (so T20 can run in parallel with T21/T22). But GameScreen renders GameBoard with fixed props and forwards no move event. T19 does not wire the move or the ack and rollback state, and T21 and T22 only change GameActions and the result screen. T20 therefore has to edit GameScreen.vue (forward the move event, pass the pending or rejected state) and probably pages/game/[id].vue. That breaks the parallel claim and the GameScreen.vue lane T21 -> T22, and the graph has no ordering for it. T20 also uses useGame.move from T18 but lists only T19 as a dep.
- **Evidence:** apps/web/app/components/game/GameScreen.vue:34-41 — "<GameBoard class=\"[grid-area:board]\" :position=\"game.position\" ... :ply-count=\"game.plyCount\" />" (no @move handler); apps/web/app/components/game/GameScreen.vue:13 — "const emit = defineEmits<{ offerDraw: [], resign: [] }>()"; docs/features/game-play/tasks/t20-board-moves-and-promotion.md:42 — "Does not touch `GameScreen.vue`, so it can run in parallel with T21 and T22."; docs/features/game-play/tasks/t22-result-screen-and-rematch.md:44 — "Runs after T21 in the `GameScreen.vue` lane."; docs/features/game-play/tasks/t20-board-moves-and-promotion.md:5 — "deps: [\"T19\"]" while What line 23 uses "`useGame.move(uci)`" from T18
- **Votes:** confirms 2 / rejects 0
  - verify:T20 (confirmed): GameScreen.vue:13 emits only offerDraw and resign, and its GameBoard usage (lines 34-41) has no @move handler. T19, T21 and T22 do not wire move, ack or rollback state through GameScreen. T20 therefore has to touch GameScreen.vue or the page, which contradicts T20 Notes line 42 and the T21 -> T22 lane in _epic.md:112. T18's useGame.move is reached only transitively, since T20 lists only T19 as a dep.

#### T20-F4 · deps-tools · low
- **Claim:** The move sound needs an audio file under apps/web/public/sounds/. That directory does not exist, and the task names no source, file name or license. An agent cannot generate a binary asset, and the pieces folder already requires a NOTICE.md for third-party art. The 'plays once per halfMoveCount' wording also does not match GameBoard, which has only a plyCount prop, so the mapping depends on T19's GameView.
- **Evidence:** apps/web/public — contains only "pieces" (no sounds/); docs/features/game-play/tasks/t20-board-moves-and-promotion.md:29 — "**Files:** ... `apps/web/public/sounds/`"; apps/web/public/pieces/NOTICE.md:1-3 — "# Chess piece artwork ... the \"cburnett\" chess pieces. - Author: Colin M.L. Burnett"; apps/web/app/components/game/GameBoard.vue:12 — "plyCount: number"
- **Votes:** confirms 2 / rejects 0
  - verify:T20 (confirmed): apps/web/public contains only pieces/, so there is no sounds/ directory. T20 names no audio source, file name or license, although pieces/ has a NOTICE.md for third-party art. GameBoard.vue:12 takes only plyCount, so 'once per halfMoveCount' depends on how T19 maps it. Low severity as claimed.

### T21

#### T21-F1 · deps-tools · high
- **Claim:** The DoD's component tests (mounting GameActions and GameScreen, driving an AlertDialog) need a component-test stack (a Vue test utility, a DOM environment such as happy-dom or jsdom, and the Vue plugin for vitest). None is installed, and no task in the chain (T18, T19, T21) names one. T18 only promises 'a web test runner'.
- **Evidence:** apps/web/package.json:23-28 — "devDependencies": { "@tailwindcss/vite": "^4.3.4", "tailwindcss": "^4.3.4", "typescript": "^6.0.3", "vue-tsc": "^3.3.14" } (no vitest, @vue/test-utils, happy-dom or jsdom). docs/features/game-play/tasks/t18-use-game-composable.md:23 — "Add a web test runner (vitest, unless plan-tests chooses otherwise) and `test` / `typecheck` scripts." (a runner only; T18's DoD tests a composable with a fake socket, not component mounting). docs/features/game-play/tasks/t21-game-actions.md:37 — "Component tests pass:". A grep for test-utils|happy-dom|jsdom|testing-library|plugin-vue over docs/, .claude/ and the package.json files finds nothing. docs/features/game-play/test-plan.md:24 — "Render in a component harness with a fake real-time connection" (the harness is not specified).
- **Votes:** confirms 2 / rejects 0
  - verify:T21 (confirmed): apps/web/package.json has no vitest, test-utils or DOM env. T18 only adds a 'web test runner' (t18:23), and test-plan.md:24 says only 'component harness'. A grep of docs, .claude and the package.json files finds no component-test stack named anywhere.

#### T21-F2 · dod-not-verifiable · medium
- **Claim:** The DoD item 'lint + typecheck clean' includes lint, and no lint command exists. The repo has no lint target, no lint script in any package.json and no eslint dependency. T01 and T02 acknowledged this ('the repo has no lint target yet'). T21 does not, and no task in T21's dependency chain (T18, T19) adds one.
- **Evidence:** docs/features/game-play/tasks/t21-game-actions.md:43 — "- [ ] lint + typecheck clean". Makefile:1 — ".PHONY: dev test db-generate migrate arch typecheck" (no lint). apps/web/package.json:5-8 — "scripts": { "dev": "nuxt dev", "build": "nuxt build" } (no lint). docs/features/game-play/tasks/t02-shared-contracts-package.md:38 — "typecheck clean; the repo has no lint target yet."
- **Votes:** confirms 2 / rejects 0
  - verify:T21 (confirmed): The Makefile has no lint target and web/server package.json have no lint script or eslint. T01 and T02 note 'no lint target yet'. T18, T19 and T21 repeat 'lint + typecheck clean' without adding one.

#### T21-F3 · dod-not-verifiable · low
- **Claim:** The web typecheck half of 'lint + typecheck clean' cannot be run through the project's make interface. CLAUDE.md says to always use make targets, and `make typecheck` only runs the server package. The web `typecheck` script is promised by T18 but is not wired into the Makefile. Also, vue-tsc needs the Nuxt-generated .nuxt/tsconfig.*.json (apps/web/tsconfig.json only references them), and no task names a `nuxt prepare` step.
- **Evidence:** Makefile:19-20 — "typecheck:\n\tpnpm --filter @chessboost/server typecheck". apps/web/tsconfig.json — "references": [ { "path": "./.nuxt/tsconfig.app.json" }, ...]. docs/features/game-play/tasks/t18-use-game-composable.md:23 — "Add ... `test` / `typecheck` scripts." (the Makefile is not in T18's files_hint at line 7).
- **Votes:** confirms 2 / rejects 0
  - verify:T21 (confirmed): Makefile typecheck runs only @chessboost/server, and apps/web has no typecheck script until T18 adds one. The nuxt prepare point is weaker, because T02:36 gives `nuxi typecheck`, which prepares .nuxt itself. The core claim, no make wiring for the web typecheck, holds.

#### T21-F4 · dependency-graph · medium
- **Claim:** T21 and T22 both modify GameScreen.vue, but neither depends on the other. Both declare only deps [T19], so the graph allows them to run in parallel and conflict. The task note says they must run in sequence, and nothing encodes that. Add an edge (for example T22 deps [T19, T21]) or merge the GameScreen.vue edits.
- **Evidence:** docs/features/game-play/tasks/t21-game-actions.md:47 — "Shares `GameScreen.vue` with T22, so the two run in sequence." docs/features/game-play/tasks/t21-game-actions.md:5 — "deps: [\"T19\"]". docs/features/game-play/tasks/tasks.json:450-455 — "id": "T22" ... "deps": [ "T19" ]. docs/features/game-play/tasks/t22-result-screen-and-rematch.md:7 — files_hint includes "apps/web/app/components/game/GameScreen.vue".
- **Votes:** confirms 2 / rejects 0
  - verify:T21 (confirmed): tasks.json and the task files give T21 and T22 only deps [T19], and both edit GameScreen.vue. The ordering exists only as prose in t21:47, t22 Notes and the _epic.md:112 lane note, not as a dependency edge.
- **Note:** T22-F5 makes the same point from T22's side and was rejected (section 4). T21-F4 was confirmed. The two verdicts differ in severity framing, not in the facts: both agree that tasks.json has no T21→T22 edge.

#### T21-F5 · dependency-graph · medium
- **Claim:** files_hint is incomplete for what T21 needs, and the data it needs is not delivered by its dep. GameActions needs the abort-window flag, the own and opponent draw-offer state, the 'declined' notice and the blocked flag. GameView has none of these fields, and GameScreen only emits offerDraw/resign. T19 only adds 'an optional rating and presence' to GameView. T18's What does not list resign, cancel, offer, accept or decline methods on useGame. To wire the new emits (cancel, acceptDraw, declineDraw) to the socket, T21 must also edit apps/web/app/types/game.ts and the page apps/web/app/pages/game/[id].vue (created by T19), and possibly useGame.ts. None of these is in files_hint. Also, GameSnapshot has no 'declined' signal. It has only drawOfferedBy and drawBlocked, so the declined notice has to be derived by comparing consecutive snapshots.
- **Evidence:** apps/web/app/types/game.ts:62 — "export interface GameView {" (fields plyCount, position, orientation, boosts, effects, schedule, clock, players, moves; no draw/abort state). apps/web/app/components/game/GameScreen.vue:13 — "const emit = defineEmits<{ offerDraw: [], resign: [] }>()". docs/features/game-play/tasks/t19-game-page-and-snapshot-mapping.md:31 — "`GameView` gets an optional rating and presence. Boost fields stay empty." docs/features/game-play/tasks/t21-game-actions.md:7 — "files_hint: [\"apps/web/app/components/game/GameActions.vue\", \"apps/web/app/components/game/GameScreen.vue\"]". packages/contracts/src/index.ts:109-110 — "drawOfferedBy: Color | null;\n  drawBlocked: DrawBlocked;" (no declined field).
- **Votes:** confirms 2 / rejects 0
  - verify:T21 (confirmed): GameView (types/game.ts:62) has no draw or abort fields. GameScreen emits only offerDraw/resign. T19 adds only optional rating and presence, and T18 lists no resign, cancel or draw methods. files_hint omits types/game.ts and pages/game/[id].vue. GameSnapshot has drawOfferedBy and drawBlocked but no 'declined' signal.

### T22

#### T22-F1 · deps-tools · high
- **Claim:** The DoD needs Vue component tests (mount GameResult/GameScreen, click Rematch/New game, check emitted socket commands and navigation). The web package has no test runner, no component-mount library and no DOM environment. T22 names none of them. Its only dep path, T18, installs a bare 'web test runner (vitest...)' with no @vue/test-utils, DOM environment or Vue/Nuxt vitest plugin, and no dep task lists them.
- **Evidence:** apps/web/package.json:5-8 — "scripts": { "dev": "nuxt dev", "build": "nuxt build" } (no test script; devDependencies at :23-28 hold only @tailwindcss/vite, tailwindcss, typescript, vue-tsc). docs/features/game-play/tasks/t18-use-game-composable.md:23 — "Add a web test runner (vitest, unless plan-tests chooses otherwise) and `test` / `typecheck` scripts." t22-result-screen-and-rematch.md:34 — "Component tests pass for:". Absent: @vue/test-utils, happy-dom/jsdom, @vitejs/plugin-vue or @nuxt/test-utils, in T18, T19 and T22. T22 should say it adds them, or T18 should.
- **Votes:** confirms 2 / rejects 0
  - verify:T22 (confirmed): T22's DoD needs component tests, but apps/web/package.json has no test script or mount library. T18 (line 23) adds only a bare vitest runner, and no task or doc names @vue/test-utils, happy-dom/jsdom or a Vue/Nuxt vitest plugin. test-plan.md:24 only says 'component harness'.

#### T22-F2 · dod-not-verifiable · medium
- **Claim:** The DoD item 'lint + typecheck clean' has no lint command. No lint script or make target exists, and no task in the epic adds one.
- **Evidence:** Makefile:1 — ".PHONY: dev test db-generate migrate arch typecheck" (no lint). apps/web/package.json:5-8 — scripts are only "dev" and "build". apps/server/package.json — scripts dev/test/db:generate/db:migrate/arch/typecheck, no lint. packages/contracts/package.json:12-14 — only "typecheck". The only 'lint' hits under docs/features/game-play/tasks are the DoD lines themselves, for example t22-result-screen-and-rematch.md:40 — "- [ ] lint + typecheck clean".
- **Votes:** confirms 2 / rejects 0
  - verify:T22 (confirmed): The Makefile has no lint target and no package has a lint script. T2's DoD itself says 'the repo has no lint target yet', and no task adds one, so 'lint clean' in T22's DoD can't be run.

#### T22-F3 · dod-not-verifiable · low
- **Claim:** 'typecheck clean' for the web app can be run only through a script that T18 will add. The root Makefile typecheck target covers the server package only, so the project rule 'always use make targets' gives no make command for the web typecheck that T22's .vue changes need.
- **Evidence:** Makefile:19-20 — "typecheck:\n\tpnpm --filter @chessboost/server typecheck". apps/web/package.json:5-8 — no typecheck script now. t18-use-game-composable.md:23 — "Add a web test runner ... and `test` / `typecheck` scripts." No task extends the make typecheck target to @chessboost/web.
- **Votes:** confirms 2 / rejects 0
  - verify:T22 (confirmed): Makefile typecheck runs only @chessboost/server. apps/web has no typecheck script now, and T18 adds a script but no task extends the make target to the web package.

#### T22-F4 · dependency-graph · medium
- **Claim:** T22 has to show status, result, rematch and presence data in GameResult and GameScreen. The client-side GameView model has none of it, and T19 (T22's only dep) adds only an optional rating and presence. T22 will therefore also have to change types/game.ts, snapshot-to-view.ts and pages/game/[id].vue (to pass result and rematch state, and to wire game:offer_rematch, game:accept_rematch and game:close_rematch plus navigation). None of these is in T22's files_hint. Nothing in the task assigns the mapping of status, result, rematchOfferedBy and rematchGameId to T19 or T22.
- **Evidence:** apps/web/app/types/game.ts:70-79 — "export interface GameView { plyCount ... orientation ... boosts ... effects ... schedule ... clock ... players ... moves }" (no status, result, rematch or presence). t19-game-page-and-snapshot-mapping.md:31 — "`GameView` gets an optional rating and presence. Boost fields stay empty." packages/contracts/src/index.ts:111-113 — "result: Result | null; rematchOfferedBy: Color | null; rematchGameId: string | null;". t22-result-screen-and-rematch.md:7 — files_hint lists only GameResult.vue and GameScreen.vue.
- **Votes:** confirms 2 / rejects 0
  - verify:T22 (confirmed): GameView in apps/web/app/types/game.ts:70-79 has no status, result, rematch or presence. T19 adds only an optional rating and presence. T22's files_hint omits types/game.ts, snapshot-to-view.ts and pages/game/[id].vue, and no task assigns the result and rematch mapping.

### T23

#### T23-F1 · deps-tools · high
- **Claim:** T23 needs a browser-automation runner (two isolated browser sessions, plus reading the database) but none is installed, no dependency task adds one, and the task defers the choice to plan-tests, whose test-plan names no tool. T18 only adds vitest (component/unit), not a browser runner. The e2e work also needs a browser-binary install step (not named) and a PostgreSQL client in whichever package hosts the DB assertion. The web package has none, and the server's pg/drizzle comes from T07/T08, not named here.
- **Evidence:** docs/features/game-play/tasks/t23-e2e-scripted-games.md:23 — "The runner is chosen by plan-tests."; docs/features/game-play/test-plan.md:26 — "Two isolated browser sessions against the real server and a fresh PostgreSQL ... Real time" (no tool named); apps/web/package.json:23-28 — devDependencies contain only @tailwindcss/vite, tailwindcss, typescript, vue-tsc (no e2e runner, no pg client); docs/features/game-play/tasks/t18-use-game-composable.md:23 — "Add a web test runner (vitest, unless plan-tests chooses otherwise)"; repo-wide grep for playwright/cypress/puppeteer finds nothing
- **Votes:** confirms 2 / rejects 0
  - verify:T23 (confirmed): t23:23 defers the runner to plan-tests, test-plan.md:26 names no tool, web devDependencies have no e2e runner or pg client, and T18 adds only vitest. The only playwright/cypress hits are in .gitignore and design docs, not in any dependency.

#### T23-F2 · deps-tools · high
- **Claim:** Every scenario creates its own player pair through the T17 pairing CLI (test-plan), but the CLI is specified to run only inside a server container. No server container or service exists (docker-compose has only postgres), and no package.json script or make target is named to invoke the CLI. T17's files_hint adds no script either. The e2e harness therefore has no defined way to create games.
- **Evidence:** docs/features/game-play/tasks/t17-module-wiring-and-pairing-cli.md:26 — "runs inside the server container only;"; docker-compose.yml:2 — "postgres:" is the only service under services; apps/server/package.json:4-11 — scripts are dev/test/db:generate/db:migrate/arch/typecheck only; docs/features/game-play/test-plan.md:208 — "every scenario creates its own player pair through the pairing CLI"
- **Votes:** confirms 2 / rejects 0
  - verify:T23 (confirmed): T17 says the CLI runs inside the server container only, docker-compose.yml has only postgres, no package.json script or make target invokes the CLI, and test-plan.md:208 requires every scenario to create its pair through it.

#### T23-F3 · dependency-graph · medium
- **Claim:** The e2e scenarios drive two different identified players from two browsers, but no dep defines how a browser session presents its dev identity to the server. T13 only says the adapter resolves what "the local session presents". T18's useGame connects and joins with no identity step, and browsers cannot set custom headers on a Socket.IO/WebSocket handshake. Without a cookie, query or other mechanism delivered by T13/T18/T19, T23 cannot log the two sessions in as different players, so a hidden prerequisite (client-side identity injection) is missing from the deps and from T23's own What.
- **Evidence:** docs/features/game-play/tasks/t13-current-person-adapters.md:25 — "resolves the player id the local session presents;"; docs/features/game-play/tasks/t18-use-game-composable.md:26 — "connect and `game:join`; state comes from `game:snapshot`;" (no identity passed); docs/features/game-play/test-plan.md:26 — "identity through the dev-only `CurrentPerson` adapter"
- **Votes:** confirms 2 / rejects 0
  - verify:T23 (confirmed): T13 says only that the adapter resolves what the local session presents, T14 reads identity at the handshake, and T18/T19 define no step that passes a dev identity. No dep delivers a way for a browser to present it.

#### T23-F4 · dod-not-verifiable · high
- **Claim:** "The e2e suite is green locally on `make dev`" cannot be proven by any existing command. `make dev` is a long-running foreground start of postgres plus the parallel dev servers, not a test run. There is no e2e script in either app and no make target. `make test` is `pnpm -r test`, and web has no test script until T18. The server jest config roots at test/ with a .spec.ts regex, so a spec placed in apps/server/test/e2e/ would be picked up by the ordinary `make test` and run real-time scenarios of about 8 minutes, with no server or browser running. The test-plan also requires "a fresh database per run", and no target resets the database.
- **Evidence:** docs/features/game-play/tasks/t23-e2e-scripted-games.md:37 — "The e2e suite is green locally on `make dev`."; Makefile:1 — ".PHONY: dev test db-generate migrate arch typecheck" (no e2e target); Makefile:3-5 — "dev:\n\tdocker compose up -d --wait postgres\n\tpnpm -r --parallel dev"; apps/server/jest.config.ts:5-6 — "roots: ['<rootDir>/src', '<rootDir>/test'], testRegex: '.*\\.(spec|test)\\.ts$'"; apps/web/package.json:5-8 — scripts are only dev and build; docs/features/game-play/test-plan.md:208 — "a fresh database per run"
- **Votes:** confirms 2 / rejects 0
  - verify:T23 (confirmed): t23:37 pins the DoD to `make dev`, which only starts postgres and the dev servers. There is no e2e make target or script, jest roots include test/ so a spec in test/e2e would run under `make test`, and nothing resets the database per run.

#### T23-F5 · dod-not-verifiable · medium
- **Claim:** The "server restart mid-game" scenario (AC-29b) must stop and restart the server while the suite runs. The only server runner is `nest start --watch` under `pnpm -r --parallel dev` started by `make dev`. No command or script lets a test kill and respawn just the server process, so the scenario is not provable with the existing tooling unless the suite owns the server process, and the DoD pins it to `make dev`.
- **Evidence:** docs/features/game-play/tasks/t23-e2e-scripted-games.md:27 — "a server restart mid-game;"; apps/server/package.json:5 — "\"dev\": \"nest start --watch\","; Makefile:5 — "pnpm -r --parallel dev"
- **Votes:** confirms 2 / rejects 0
  - verify:T23 (confirmed): t23:27 requires a mid-game server restart, the only server runner is `nest start --watch` under `make dev`, and no command exists for a test to kill and respawn just the server.

#### T23-F6 · dod-not-verifiable · medium
- **Claim:** "lint + typecheck clean" has no lint command (no lint script or make target anywhere; T1 and T2 already note this). `make typecheck` covers only @chessboost/server, so a TypeScript e2e suite under apps/web/e2e/ is not typechecked by it, and the web package gets its typecheck script only from T18 with no make target. The e2e files are not covered by a defined typecheck target either.
- **Evidence:** docs/features/game-play/tasks/t23-e2e-scripted-games.md:40 — "lint + typecheck clean"; Makefile:19-20 — "typecheck:\n\tpnpm --filter @chessboost/server typecheck"; docs/features/game-play/tasks/t02-shared-contracts-package.md:38 — "lint + typecheck clean — typecheck clean; the repo has no lint target yet."; apps/web/package.json:5-8 — no lint or typecheck script
- **Votes:** confirms 2 / rejects 0
  - verify:T23 (confirmed): No lint script or make target exists, `make typecheck` runs only the server package, and web gets a typecheck script only from T18 with no make target, so apps/web/e2e/ is not covered.

#### T23-F7 · dod-not-verifiable · low
- **Claim:** "Each listed AC has one named scenario" lists 11 ACs, but the task's own What names 7 scenarios, and test-plan folds AC-28 and AC-31 into other scenarios (AC-28 into timeout-while-offline, AC-31 into drop-and-reconnect). There is no defined naming convention or command to check one-to-one coverage, so the item is only checkable by hand unless the scenario names carry AC ids. The "lateness ≤ 1 s" assertion also needs the deadline source (the DB deadline column versus the stored end time) pinned. T23 does not name it, and it is defined only in data-model.md.
- **Evidence:** docs/features/game-play/tasks/t23-e2e-scripted-games.md:38 — "Each listed AC has one named scenario."; docs/features/game-play/test-plan.md:140 — "| AC-28 | covered by the timeout-while-offline scenario | UI-e2e | see AC-08 | T23 |"; docs/features/game-play/test-plan.md:156 — "| AC-31 | covered by the drop-and-reconnect scenario"
- **Votes:** confirms 2 / rejects 0
  - verify:T23 (confirmed): t23:38 quotes correctly. It lists 11 ACs against 7 scenarios, test-plan.md folds AC-28 and AC-31 into other scenarios, and no naming convention or check for one-to-one coverage is defined. The weakness is real but low severity.

## 3. Files-touched overlap

`files_touched` is each auditor's estimate of the files a task will really change. It includes files the task needs but does not list in files_hint. Three kinds of file were left out of `files_touched` for every task: `docs/features/game-play/tasks/tracker.md`, `docs/features/game-play/tasks/tasks.json`, and the task's own `.md` file. Every task edits these, so including them would make every pair overlap.

Directory entries (for example `apps/server/src/game/presentation/dto/`) count as one shared file when two tasks list the same directory. A directory and a file inside it were not matched against each other. For example, T11's `apps/server/test/` is not matched against other tasks' files under `apps/server/test/`.

### 3.1 Matrix (cell = number of shared files; blank = 0)

| | T3 | T4 | T5 | T6 | T7 | T8 | T9 | T10 | T11 | T12 | T13 | T14 | T15 | T16 | T17 | T18 | T19 | T20 | T21 | T22 | T23 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **T3** | — |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| **T4** |  | — |  |  | 2 | 2 |  |  | 2 |  |  | 2 | 2 | 2 | 1 | 1 | 1 | 1 | 1 | 1 | 2 |
| **T5** |  |  | — | 3 |  | 2 |  |  |  |  |  |  |  | 1 |  |  |  |  |  |  |  |
| **T6** |  |  | 3 | — |  | 2 |  |  |  |  |  |  |  | 1 |  |  |  |  |  |  |  |
| **T7** |  | 2 |  |  | — | 2 |  |  | 2 |  |  | 2 | 2 | 2 | 1 | 1 | 1 | 1 | 1 | 1 | 2 |
| **T8** |  | 2 | 2 | 2 | 2 | — |  |  | 4 |  |  | 2 | 2 | 3 | 2 | 1 | 1 | 1 | 2 | 1 | 3 |
| **T9** |  |  |  |  |  |  | — |  | 2 |  |  |  |  | 1 |  |  |  |  |  |  |  |
| **T10** |  |  |  |  |  |  |  | — |  |  |  |  |  |  |  |  |  |  |  |  |  |
| **T11** |  | 2 |  |  | 2 | 4 | 2 |  | — |  |  | 2 | 2 | 2 | 1 | 1 | 1 | 1 | 1 | 1 | 2 |
| **T12** |  |  |  |  |  |  |  |  |  | — |  |  |  |  |  |  |  |  |  |  |  |
| **T13** |  |  |  |  |  |  |  |  |  |  | — |  |  |  |  |  |  |  |  |  |  |
| **T14** |  | 2 |  |  | 2 | 2 |  |  | 2 |  |  | — | 5 | 5 | 1 | 1 | 1 | 1 | 1 | 1 | 2 |
| **T15** |  | 2 |  |  | 2 | 2 |  |  | 2 |  |  | 5 | — | 5 | 1 | 1 | 1 | 1 | 1 | 1 | 2 |
| **T16** |  | 2 | 1 | 1 | 2 | 3 | 1 |  | 2 |  |  | 5 | 5 | — | 2 | 1 | 1 | 1 | 1 | 1 | 2 |
| **T17** |  | 1 |  |  | 1 | 2 |  |  | 1 |  |  | 1 | 1 | 2 | — |  |  |  | 1 |  | 2 |
| **T18** |  | 1 |  |  | 1 | 1 |  |  | 1 |  |  | 1 | 1 | 1 |  | — | 2 | 3 | 4 | 2 | 2 |
| **T19** |  | 1 |  |  | 1 | 1 |  |  | 1 |  |  | 1 | 1 | 1 |  | 2 | — | 5 | 6 | 6 | 2 |
| **T20** |  | 1 |  |  | 1 | 1 |  |  | 1 |  |  | 1 | 1 | 1 |  | 3 | 5 | — | 6 | 5 | 2 |
| **T21** |  | 1 |  |  | 1 | 2 |  |  | 1 |  |  | 1 | 1 | 1 | 1 | 4 | 6 | 6 | — | 6 | 3 |
| **T22** |  | 1 |  |  | 1 | 1 |  |  | 1 |  |  | 1 | 1 | 1 |  | 2 | 6 | 5 | 6 | — | 2 |
| **T23** |  | 2 |  |  | 2 | 3 |  |  | 2 |  |  | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 3 | 2 | — |

Most overlaps are only `pnpm-lock.yaml`, `apps/server/package.json`, `apps/web/package.json` or `Makefile`, which any task that installs a package or adds a script touches. The overlaps in source files are listed below.

### 3.2 Shared files per pair

| Pair | Shared files |
|---|---|
| T4–T7 | apps/server/package.json, pnpm-lock.yaml |
| T4–T8 | apps/server/package.json, pnpm-lock.yaml |
| T4–T11 | apps/server/package.json, pnpm-lock.yaml |
| T4–T14 | apps/server/package.json, pnpm-lock.yaml |
| T4–T15 | apps/server/package.json, pnpm-lock.yaml |
| T4–T16 | apps/server/package.json, pnpm-lock.yaml |
| T4–T17 | apps/server/package.json |
| T4–T18 | pnpm-lock.yaml |
| T4–T19 | pnpm-lock.yaml |
| T4–T20 | pnpm-lock.yaml |
| T4–T21 | pnpm-lock.yaml |
| T4–T22 | pnpm-lock.yaml |
| T4–T23 | apps/server/package.json, pnpm-lock.yaml |
| T5–T6 | apps/server/src/game/domain/game.ts, apps/server/src/game/domain/end-reason.ts, apps/server/src/game/domain/errors.ts |
| T5–T8 | apps/server/src/game/domain/game.ts, apps/server/src/game/domain/errors.ts |
| T5–T16 | apps/server/src/game/domain/errors.ts |
| T6–T8 | apps/server/src/game/domain/game.ts, apps/server/src/game/domain/errors.ts |
| T6–T16 | apps/server/src/game/domain/errors.ts |
| T7–T8 | apps/server/package.json, pnpm-lock.yaml |
| T7–T11 | apps/server/package.json, pnpm-lock.yaml |
| T7–T14 | apps/server/package.json, pnpm-lock.yaml |
| T7–T15 | apps/server/package.json, pnpm-lock.yaml |
| T7–T16 | apps/server/package.json, pnpm-lock.yaml |
| T7–T17 | apps/server/package.json |
| T7–T18 | pnpm-lock.yaml |
| T7–T19 | pnpm-lock.yaml |
| T7–T20 | pnpm-lock.yaml |
| T7–T21 | pnpm-lock.yaml |
| T7–T22 | pnpm-lock.yaml |
| T7–T23 | apps/server/package.json, pnpm-lock.yaml |
| T8–T11 | apps/server/src/game/domain/ports/game-repository.ts, apps/server/src/game/infrastructure/drizzle-game-repository.ts, apps/server/package.json, pnpm-lock.yaml |
| T8–T14 | apps/server/package.json, pnpm-lock.yaml |
| T8–T15 | apps/server/package.json, pnpm-lock.yaml |
| T8–T16 | apps/server/src/game/domain/errors.ts, apps/server/package.json, pnpm-lock.yaml |
| T8–T17 | apps/server/package.json, Makefile |
| T8–T18 | pnpm-lock.yaml |
| T8–T19 | pnpm-lock.yaml |
| T8–T20 | pnpm-lock.yaml |
| T8–T21 | pnpm-lock.yaml, Makefile |
| T8–T22 | pnpm-lock.yaml |
| T8–T23 | apps/server/package.json, pnpm-lock.yaml, Makefile |
| T9–T11 | apps/server/src/game/application/make-half-move.ts, apps/server/src/game/application/event-publisher.ts |
| T9–T16 | apps/server/src/game/application/get-snapshot.ts |
| T11–T14 | apps/server/package.json, pnpm-lock.yaml |
| T11–T15 | apps/server/package.json, pnpm-lock.yaml |
| T11–T16 | apps/server/package.json, pnpm-lock.yaml |
| T11–T17 | apps/server/package.json |
| T11–T18 | pnpm-lock.yaml |
| T11–T19 | pnpm-lock.yaml |
| T11–T20 | pnpm-lock.yaml |
| T11–T21 | pnpm-lock.yaml |
| T11–T22 | pnpm-lock.yaml |
| T11–T23 | apps/server/package.json, pnpm-lock.yaml |
| T14–T15 | apps/server/src/game/presentation/game.gateway.ts, apps/server/src/game/presentation/dto/, apps/server/src/game/presentation/error-mapping.ts, apps/server/package.json, pnpm-lock.yaml |
| T14–T16 | apps/server/src/game/presentation/game.gateway.ts, apps/server/src/game/presentation/dto/, apps/server/src/game/presentation/error-mapping.ts, apps/server/package.json, pnpm-lock.yaml |
| T14–T17 | apps/server/package.json |
| T14–T18 | pnpm-lock.yaml |
| T14–T19 | pnpm-lock.yaml |
| T14–T20 | pnpm-lock.yaml |
| T14–T21 | pnpm-lock.yaml |
| T14–T22 | pnpm-lock.yaml |
| T14–T23 | apps/server/package.json, pnpm-lock.yaml |
| T15–T16 | apps/server/src/game/presentation/game.gateway.ts, apps/server/src/game/presentation/dto/, apps/server/src/game/presentation/error-mapping.ts, apps/server/package.json, pnpm-lock.yaml |
| T15–T17 | apps/server/package.json |
| T15–T18 | pnpm-lock.yaml |
| T15–T19 | pnpm-lock.yaml |
| T15–T20 | pnpm-lock.yaml |
| T15–T21 | pnpm-lock.yaml |
| T15–T22 | pnpm-lock.yaml |
| T15–T23 | apps/server/package.json, pnpm-lock.yaml |
| T16–T17 | apps/server/src/game/game.module.ts, apps/server/package.json |
| T16–T18 | pnpm-lock.yaml |
| T16–T19 | pnpm-lock.yaml |
| T16–T20 | pnpm-lock.yaml |
| T16–T21 | pnpm-lock.yaml |
| T16–T22 | pnpm-lock.yaml |
| T16–T23 | apps/server/package.json, pnpm-lock.yaml |
| T17–T21 | Makefile |
| T17–T23 | apps/server/package.json, Makefile |
| T18–T19 | apps/web/package.json, pnpm-lock.yaml |
| T18–T20 | apps/web/vitest.config.ts, apps/web/package.json, pnpm-lock.yaml |
| T18–T21 | apps/web/app/composables/useGame.ts, apps/web/vitest.config.ts, apps/web/package.json, pnpm-lock.yaml |
| T18–T22 | apps/web/package.json, pnpm-lock.yaml |
| T18–T23 | apps/web/package.json, pnpm-lock.yaml |
| T19–T20 | apps/web/app/pages/game/[id].vue, apps/web/app/types/game.ts, apps/web/app/components/game/GameScreen.vue, apps/web/package.json, pnpm-lock.yaml |
| T19–T21 | apps/web/app/pages/game/[id].vue, apps/web/app/lib/snapshot-to-view.ts, apps/web/app/types/game.ts, apps/web/app/components/game/GameScreen.vue, apps/web/package.json, pnpm-lock.yaml |
| T19–T22 | apps/web/app/pages/game/[id].vue, apps/web/app/lib/snapshot-to-view.ts, apps/web/app/types/game.ts, apps/web/app/components/game/GameScreen.vue, apps/web/package.json, pnpm-lock.yaml |
| T19–T23 | apps/web/package.json, pnpm-lock.yaml |
| T20–T21 | apps/web/app/components/game/GameScreen.vue, apps/web/app/pages/game/[id].vue, apps/web/app/types/game.ts, apps/web/package.json, pnpm-lock.yaml, apps/web/vitest.config.ts |
| T20–T22 | apps/web/app/components/game/GameScreen.vue, apps/web/app/pages/game/[id].vue, apps/web/app/types/game.ts, apps/web/package.json, pnpm-lock.yaml |
| T20–T23 | apps/web/package.json, pnpm-lock.yaml |
| T21–T22 | apps/web/app/components/game/GameScreen.vue, apps/web/app/types/game.ts, apps/web/app/pages/game/[id].vue, apps/web/app/lib/snapshot-to-view.ts, apps/web/package.json, pnpm-lock.yaml |
| T21–T23 | apps/web/package.json, pnpm-lock.yaml, Makefile |
| T22–T23 | apps/web/package.json, pnpm-lock.yaml |

No other pair shares a file. T3, T10, T12 and T13 share no file with any other task.

### 3.3 Parallel-safe groups

Within each group, no two tasks share a file. Sharing no file only means the tasks will not conflict on edits. Dependencies in `tasks.json` still apply, so a task cannot start before its deps are done. The "Still ordered by deps" column lists every pair in the group that `tasks.json` orders, directly or through a chain.

| # | Group | Still ordered by deps |
|---|---|---|
| 1 | T3, T4, T5, T9, T10, T12, T13 | T3→T5 (direct), T4→T5 (direct), T9→T10 (direct); T3→T9, T3→T10, T4→T9, T4→T10, T5→T9, T5→T10 (transitive). Only T3, T4, T12 and T13 can really run at the same time. T5, T9 and T10 are a chain that depends on T3 and T4 |
| 2 | T6, T7 | none, so these two can run at the same time |
| 3 | T8 | — |
| 4 | T11 | — |
| 5 | T14 | — |
| 6 | T15 | — |
| 7 | T16 | — |
| 8 | T17, T18 | none, so these two can run at the same time |
| 9 | T19 | — |
| 10 | T20 | — |
| 11 | T21 | — |
| 12 | T22 | — |
| 13 | T23 | — |

Two things follow from these groups:

- T20, T21 and T22 each sit in their own group, because each shares GameScreen.vue, types/game.ts and pages/game/[id].vue with the others. This matches T20-F3 and T21-F4, and contradicts T20's note that it "can run in parallel with T21 and T22".
- T10 has no file overlap with T11, but T10 is in group 1 only because it shares no files with the tasks there. In practice T10 runs after T9 (direct dep), so it lines up with T11. T11-F2 and T16-F4 also argue that T10 should become a dep of T11 and T16.

## 4. Filtered out by verification

These findings were rejected: they had more reject votes than confirm votes. They are not counted in sections 1–2.

#### T6-F3 · dependency-graph · low — rejected (confirms 1 / rejects 2)
- **Claim:** T6 needs new domain error codes (game.not_started, game.cancel_not_allowed, game.draw_offer_blocked with retryAfter own_half_move, game.no_offer) and the end reasons Resign and draw_agreement. These live in errors.ts and end-reason.ts, which T5 creates, but T6's files_hint does not list them. T5's What does not promise these specific errors or reasons. Domain code cannot import @chessboost/contracts, because domain-no-external forbids npm and workspace packages. The domain must therefore define its own copies, so T6 has to modify errors.ts and end-reason.ts.
- **Evidence:** docs/features/game-play/tasks/t06-game-aggregate-offers.md:7 — "files_hint": ["apps/server/src/game/domain/game.ts", "apps/server/src/game/domain/draw-offer.ts"]. docs/features/game-play/tasks/t05-game-aggregate-core.md:7 — files_hint includes "errors.ts" and "end-reason.ts"; line 25 — "Typed errors (`NotYourTurn`, `IllegalMove`, `GameOver`, …) matching the events.md codes." (no mention of not_started, cancel_not_allowed, draw_offer_blocked, no_offer or the resign / draw_agreement reasons). packages/contracts/src/index.ts:25-28 — the four codes exist only in the contracts package; line 11 — 'draw_agreement'. apps/server/.dependency-cruiser.cjs:17-26 — domain-no-external forbids dependencyTypes 'npm', 'npm-dev', 'npm-no-pkg', 'npm-unknown'.
- **Verifier reasons:**
  - verify:T6 (rejected): The premise is contestable. t05:25 promises typed errors 'matching the events.md codes', with a trailing '…', so it covers the full code set including not_started, cancel_not_allowed, draw_offer_blocked and no_offer. t05 also owns end-reason.ts, the closed set of end reasons. files_hint is only a hint, so a T6 edit to those T5 files is normal in-lane work, not a missing dependency.
  - tiebreak1:T6 (rejected): The quotes are real (t06 files_hint lists only game.ts and draw-offer.ts, and domain-no-external blocks npm and workspace imports). But the gap is not established. t05-game-aggregate-core.md:25 promises typed errors "matching the events.md codes", with a "…" after the examples. contracts/events.md:183-186 defines game.not_started, game.cancel_not_allowed, game.draw_offer_blocked and game.no_offer in that same table. T5 owns errors.ts and end-reason.ts, and T6 depends on T5, so these files are T5's deliverable. T5's end-reason.ts is the domain EndReason set, which includes resign and draw_agreement. T6 does not need to modify those files, and the claim that T5 does not promise these codes does not hold.

#### T15-F2 · deps-tools · high — rejected (confirms 1 / rejects 2)
- **Claim:** The DoD requires socket integration tests, which need a Socket.IO client in apps/server. `socket.io-client` is not in apps/server/package.json. T14's What installs only `@nestjs/websockets`, `@nestjs/platform-socket.io` and `socket.io`, and does not install `socket.io-client`, even though T14's own DoD uses it. The only task that installs it is T18, which targets apps/web and runs after T15. T15's task text names no install step, so the tests cannot connect a client unless someone adds the package.
- **Evidence:** apps/server/package.json:12-22 — devDependencies are "@nestjs/cli", "@nestjs/testing", "@types/jest", "@types/node", "dependency-cruiser", "jest", "ts-jest", "ts-node", "typescript" (no socket.io-client); docs/features/game-play/tasks/t14-game-gateway-core.md:25 — "- Install `@nestjs/websockets`, `@nestjs/platform-socket.io` and `socket.io`."; docs/features/game-play/tasks/t14-game-gateway-core.md:38 — "- [ ] Integration tests with `socket.io-client` against a Nest test app pass for:"; docs/features/game-play/tasks/t18-use-game-composable.md:23 — "- Install `socket.io-client`." (web app, later task); docs/features/game-play/tasks/t15-resign-cancel-draw-slice.md:30 — "- [ ] Socket integration tests pass for:"
- **Verifier reasons:**
  - verify:T15 (rejected): The facts are right. socket.io-client is not in apps/server/package.json, and T14's What omits it. But T14 is T15's dependency, and T14's DoD (t14:38) requires passing socket.io-client integration tests, so the package has to be installed by the time T15 starts. The gap is in T14's What list, not in T15. Rating it high for T15 is wrong.
  - tiebreak1:T15 (rejected): The quotes are accurate: socket.io-client is absent from apps/server/package.json, and T14's What lists no install for it. But T15 depends on T14, and T14's DoD (t14-game-gateway-core.md:38) requires passing integration tests with `socket.io-client` against a Nest test app in apps/server. That DoD cannot be met unless T14 adds the package, so it will be present before T15 starts, and T15's socket tests reuse that harness. T18's install targets apps/web and is unrelated. At most this is a wording gap in T14's What, not a missing dependency for T15.

#### T17-F8 · architecture · low — rejected (confirms 1 / rejects 2)
- **Claim:** create-pairing.cli.ts has no importer, because it is a standalone entry point and not imported by match.module.ts. The no-orphans rule (severity warn) exempts only main.ts, so make arch will report an orphan warning. It is not an error, but it contradicts a clean "green" and the exemption list cannot be widened (do not weaken rules).
- **Evidence:** apps/server/.dependency-cruiser.cjs:92-97 — "name: 'no-orphans', severity: 'warn', ... pathNot: ['\\.d\\.ts$', '^src/main\\.ts$', '(^|/)\\.[^/]+\\.(c|m)?js$']"; .claude/rules/server-architecture.md — "Do not weaken or disable rules in `.dependency-cruiser.cjs` to make a check pass."
- **Verifier reasons:**
  - verify:T17 (rejected): The no-orphans rule matches only modules with no dependencies at all, in either direction. The CLI imports other modules, so it has outgoing dependencies and is not an orphan. The rule is also only a warning.
  - tiebreak1:T17 (rejected): The no-orphans rule (.dependency-cruiser.cjs:92-97, severity warn) quotes correctly. But dependency-cruiser treats a module as an orphan only if it has no incoming and no outgoing dependencies. A CLI that bootstraps Nest or publishes MatchCreated through shared/events will import those, so it has outgoing dependencies and is not an orphan. The task file (t17-module-wiring-and-pairing-cli.md) says only that the CLI publishes through shared/events and does not describe a dependency-free file. The claim is also speculative, because the file does not exist yet. Even if a warning appeared, DoD requires make arch to be green, and a warn does not fail it.

#### T22-F5 · dependency-graph · low — rejected (confirms 1 / rejects 2)
- **Claim:** The existing GameScreen.vue props and emits are only { game: GameView } with the emits offerDraw and resign. T22 has to add rematch, new-game and close-rematch handling there. T21 edits the same emit surface. The epic orders the two through a serialization lane, so the missing T21 in deps is not an error, but tasks.json does not encode that order and the dependency graph alone allows T21 and T22 to run in parallel.
- **Evidence:** apps/web/app/components/game/GameScreen.vue:9 — "const emit = defineEmits<{ offerDraw: [], resign: [] }>()". docs/features/game-play/tasks/_epic.md:112 — "`components/game/GameScreen.vue`: T21 → T22." tasks.json T22 entry — "deps": ["T19"].
- **Verifier reasons:**
  - verify:T22 (rejected): The claim says the missing T21 dep is not an error. The T21→T22 order on GameScreen.vue is already recorded in _epic.md:112 serialization lanes and in T22's Notes ('Runs after T21'), so it is a documented ordering, not a readiness gap.
  - tiebreak1:T22 (rejected): The finding concedes the missing T21 dep is not an error. The order is already stated twice: t22-result-screen-and-rematch.md:44 says "Runs after T21 in the GameScreen.vue lane", and _epic.md:112 has the lane "T21 → T22". The cited emit line is also off, since defineEmits is at GameScreen.vue:13, not :9.

### Unresolved findings

None. Every finding that went to a tiebreak got a majority verdict.

## 5. Run stats

| Stage | Agents |
|---|---|
| audit | 21 |
| verify | 21 |
| tiebreak | 6 |
| report | 1 |
| **Total** | **49** (cap 70) |

- Output tokens through Stage 2: **206,120**. This includes the orchestrating session's turn. Stage 3 (this report) is not counted.
- Input tokens: not available to the workflow.
- Subagent tokens (input + output), from the workflow run's usage: **~1.85M** (1,852,209) across all 49 agents, including the Stage 3 report agent. Wall-clock: **~13 min**.
