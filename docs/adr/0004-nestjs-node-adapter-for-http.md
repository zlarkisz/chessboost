# ADR 0004 — NestJS NodeAdapter as the HTTP platform

- Status: accepted
- Date: 2026-12-17

## Context

- `NestFactory.create()` needs an HTTP platform package; without one the server exits with `No driver (HTTP) has been selected`. T1 (server skeleton) did not name one, and no `make` target caught the gap — only a manual `pnpm dev` did.
- NestJS 12 ships three adapters: `ExpressAdapter` (`@nestjs/platform-express`), `FastifyAdapter` (`@nestjs/platform-fastify`) and `NodeAdapter` (`@nestjs/platform-node`, built directly on `node:http`).
- The NestJS docs recommend `NodeAdapter` since v12.3 and announce it as the default in v13; Express stays the implicit default in v12 only for backward compatibility.
- The server has no HTTP code yet and no dependency on Express APIs or Express-only middleware.
- The realtime channel is Socket.IO through `@nestjs/platform-socket.io` (`docs/features/game-play/adr/0002-socket-io-for-realtime-channel.md`); HTTP carries little traffic.

## Decision

The server runs on `NodeAdapter`, passed explicitly in `apps/server/src/main.ts`: `NestFactory.create<NestNodeApplication>(AppModule, new NodeAdapter())`. Passing the adapter explicitly keeps the platform fixed when the framework default changes.

## Alternatives considered

- **ExpressAdapter.** Rejected: it is the legacy default kept for compatibility; nothing in chessboost depends on Express, and staying on it means a migration when v13 switches the default.
- **FastifyAdapter.** Rejected: its advantage is the Fastify plugin ecosystem and route constraints, which chessboost does not need; Socket.IO needs extra adapter setup on Fastify.
- **No explicit adapter (implicit default).** Rejected: the platform would change silently on the v13 upgrade.

## Consequences

- `@nestjs/platform-node` is a runtime dependency of `apps/server`.
- Express-only middleware cannot be dropped in without checking the docs' Express-compatibility list.
- Not verified yet: Socket.IO through `@nestjs/platform-socket.io` on top of `NodeAdapter`. `IoAdapter` attaches to the underlying `http.Server`, which `NodeAdapter` provides, so it is expected to work; T14 must confirm it before building the gateway. If it fails, revisit this ADR rather than work around it in the gateway.
