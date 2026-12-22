---
id: T21
title: "Wire GameActions: resign with confirmation, the draw offer states and Cancel in the abort window"
layer: "ui"
deps: ["T19", "T20"]
acs: ["AC-11", "AC-12", "AC-13", "AC-14", "AC-14b", "AC-15", "AC-32b"]
files_hint: ["apps/web/app/components/game/GameActions.vue", "apps/web/app/components/game/GameScreen.vue", "apps/web/app/pages/game/[id].vue"]
owner: "Gleb Bufin"
estimate: "M"
status: "todo"
---

# T21 — Wire GameActions: resign with confirmation, the draw offer states and Cancel in the abort window

## Why

Reuse `GameActions` and `AlertDialog` ([architecture-map](../../../architecture-map.md) §Frontend). Covers [PRD US-03, US-04, AC-32b](../PRD.md).

**ACs:** AC-11, AC-12, AC-13, AC-14, AC-14b, AC-15, AC-32b ([PRD §5](../PRD.md)) · **Blocked by:** T19, T20 · **Estimate:** M

## What

- Abort window: only Cancel is shown.
- Otherwise:
  - Resign (soft red) opens an `AlertDialog`; full red appears only in the dialog;
  - Offer draw is secondary / tonal.
- Draw states:
  - an opponent offer is waiting → Accept / Decline;
  - the own offer is waiting → shown as offered;
  - declined → a notice;
  - `game.draw_offer_blocked` → the message «you can offer a draw again after your next half-move».
- Wiring: `GameScreen` emits cancel / resign / offer, accept, decline draw; `pages/game/[id].vue` calls the matching `useGame` actions. The draw state comes from `GameView` (T19).

**Files:** `apps/web/app/components/game/GameActions.vue`, `apps/web/app/components/game/GameScreen.vue`, `apps/web/app/pages/game/[id].vue`

## Definition of Done

- [ ] Component tests pass:
  - the abort window shows only Cancel;
  - resign emits only after confirming;
  - cancelling the dialog emits nothing (AC-12);
  - each draw state renders;
  - the blocked message is shown.
- [ ] `make lint` and `make typecheck` are green.

## Notes

- Component tests use the T18 harness (`@nuxt/test-utils`, `mountSuspended`); install no test packages here.
- Second in the `GameScreen.vue` / game page lane (T20 → T21 → T22).
- UI copy comes from `docs/design/`.
