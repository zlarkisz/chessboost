---
id: T18
title: "Add the useGame composable: typed socket, snapshot state, local countdown, commandId and acks"
layer: "ui"
deps: ["T2", "T24"]
acs: ["AC-07", "AC-27", "AC-27b", "AC-29"]
files_hint: ["apps/web/app/composables/useGame.ts", "apps/web/vitest.config.ts", "apps/web/nuxt.config.ts", "apps/web/package.json", "pnpm-lock.yaml", ".env.example"]
owner: "Gleb Bufin"
estimate: "L"
status: "todo"
---

# T18 — Add the useGame composable: typed socket, snapshot state, local countdown, commandId and acks

## Why

One composable owns the live game state ([sad §4](../sad.md) UI-architecture). Rules for actions while disconnected: [ADR-0002](../adr/0002-socket-io-for-realtime-channel.md). Flow: `Critical flow 3`.

**ACs:** AC-07, AC-27, AC-27b, AC-29 ([PRD §5](../PRD.md)) · **Blocked by:** T2, T24 · **Estimate:** L

## What

- Install in `apps/web`: `pnpm add socket.io-client` and `pnpm add -D vitest @nuxt/test-utils @vue/test-utils happy-dom`.
- Test harness for the whole web branch: `vitest.config.ts` with `defineVitestConfig` from `@nuxt/test-utils/config` and `environment: 'nuxt'` (happy-dom), so Nuxt auto-imports, the `~`/`@` aliases and the shadcn components resolve in tests. Components are mounted with `mountSuspended`. `test` and `test:unit` scripts in `apps/web` (`vitest run`; `make test-unit` from T24 picks up `test:unit` — no database needed); `exclude: ['e2e/**']`, so T23's Playwright specs stay out. The web typecheck is part of `make typecheck` (T24).
- Set `routeRules: { "/game/**": { ssr: false } }`.
- Dev proxy in `nuxt.config.ts`: `vite.server.proxy` forwards `/socket.io` to the server (`ws: true`, target `http://localhost:${SERVER_PORT}`), so dev is same-origin like production. Drop `NUXT_PUBLIC_WS_URL` from `.env.example` — nothing reads it.
- `useGame(id)` uses the typed socket from `@chessboost/contracts`:
  - connect to the page's own origin (`io()` with no URL — same origin in dev and production, no CORS) with `withCredentials: true`, then `game:join`; the identity is the cookie the browser already carries (Cloudflare in production, `dev_player_id` in dev — T13); the client never sends an identity of its own;
  - state comes from `game:snapshot`; also exposes `you` (from the `game:join` ack), `presence` (from snapshots and the `game:presence` push) and `notFound` (a join rejected with `game.not_found`);
  - local countdown with monotonic time from receipt, active side only;
  - `commandId = crypto.randomUUID()` per action;
  - actions are sent only while connected, with an ack and a timeout. There is no emit buffer and no resend;
  - no ack → the half-move stays pending until the next snapshot;
  - on reconnect → `game:join` again.

**Files:** `apps/web/app/composables/useGame.ts`, `apps/web/vitest.config.ts`, `apps/web/nuxt.config.ts`, `apps/web/package.json`, `pnpm-lock.yaml`, `.env.example`

## Definition of Done

- [ ] Composable tests with a fake socket pass for:
  - a snapshot updates the state;
  - the countdown runs only for the active side;
  - while disconnected an action is refused locally and nothing is emitted;
  - an ack timeout keeps the move pending until the next snapshot;
  - a reconnect re-joins;
  - the socket connects to the page origin through the dev proxy;
  - `you` comes from the join ack, a `game:presence` push updates `presence`, and a `game.not_found` rejection sets `notFound`.
- [ ] Harness smoke test: `mountSuspended` mounts the existing `GameScreen.vue` with a `GameView` fixture and finds its board; `make test-unit` and `make test` run it.
- [ ] `vitest.config.ts` excludes `e2e/**`, so the Playwright specs of T23 never run under Vitest.
- [ ] `make lint` and `make typecheck` are green.

## Notes

- Depends only on T2 and T24, not on server code, so the web branch runs in parallel with the server.
- T19–T22 reuse this harness and install no test packages of their own.
