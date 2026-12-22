---
id: T13
title: "Add the CurrentPerson port and a dev-only adapter"
layer: "infra"
deps: ["T1", "T24"]
acs: ["AC-04", "AC-05"]
files_hint: ["apps/server/src/game/domain/ports/current-person.ts", "apps/server/src/game/infrastructure/dev-current-person.ts"]
owner: "Gleb Bufin"
estimate: "S"
status: "todo"
---

# T13 — Add the CurrentPerson port and a dev-only adapter

## Why

Identity comes from Cloudflare Access until the auth feature exists ([ADR-0008](../adr/0008-cloudflare-access-identity-until-auth-feature.md), [sad §8](../sad.md) Authentication and Privacy). Module 7 runs game-play locally only, so this task ships the port and the dev adapter; the Cloudflare Access adapter is deferred to the deploy ([deferred/cf-access-adapter.md](./deferred/cf-access-adapter.md)). The port keeps the swap local to one binding.

**ACs:** AC-04, AC-05 — the missing-identity part only; token checks move with the deferred adapter ([PRD §5](../PRD.md)) · **Blocked by:** T1, T24 · **Estimate:** S

## What

- `CurrentPerson` port: resolve a player id from the handshake, or report the connection as unauthenticated.
- A dev-only adapter:
  - reads the `dev_player_id` cookie from the Socket.IO handshake headers — the same shape as the production adapter reading the Cloudflare cookie, so the web code is identical in dev and production;
  - a handshake without an identity is unauthenticated;
  - refuses to bind in production.

**Files:** `apps/server/src/game/domain/ports/current-person.ts`, `apps/server/src/game/infrastructure/dev-current-person.ts`

## Definition of Done

- [ ] Tests pass for:
  - a handshake with a `dev_player_id` cookie resolves to that player;
  - a handshake without an identity is unauthenticated;
  - the dev adapter throws when bound with `NODE_ENV=production`.
- [ ] `make lint` and `make typecheck` are green.

## Notes

- Setting the cookie: manually in dev through the browser DevTools; in e2e each Playwright context sets its own (T23). Cookies on `localhost` are shared across ports, so web and server on different ports both see it.
- Not in scope: the Cloudflare Access JWT adapter — see [deferred/cf-access-adapter.md](./deferred/cf-access-adapter.md).
