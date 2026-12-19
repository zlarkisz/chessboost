import type {
  ClientToServerEvents,
  ERROR_CODES,
  ErrorCode,
  GameSnapshot,
  ServerToClientEvents,
} from '../src/index.js';

export const actions = {
  'game:join': true,
  'game:move': true,
  'game:resign': true,
  'game:cancel': true,
  'game:offer_draw': true,
  'game:accept_draw': true,
  'game:decline_draw': true,
  'game:offer_rematch': true,
  'game:accept_rematch': true,
  'game:close_rematch': true,
} satisfies Record<keyof ClientToServerEvents, true>;

export const pushes = {
  'game:snapshot': true,
  'game:presence': true,
} satisfies Record<keyof ServerToClientEvents, true>;

export const errorCodes = {
  'auth.unauthenticated': true,
  'game.not_found': true,
  'game.invalid_message': true,
  'game.not_your_turn': true,
  'game.illegal_move': true,
  'game.over': true,
  'game.not_started': true,
  'game.cancel_not_allowed': true,
  'game.draw_offer_blocked': true,
  'game.no_offer': true,
  'game.rematch_not_allowed': true,
  'game.opponent_offline': true,
  'game.player_has_active_game': true,
  'game.internal_error': true,
} satisfies Record<ErrorCode, true>;

type MissingRuntimeCodes = Exclude<ErrorCode, (typeof ERROR_CODES)[number]>;
export const runtimeCodesComplete: [MissingRuntimeCodes] extends [never]
  ? true
  : MissingRuntimeCodes = true;

export const snapshotFields = {
  gameId: true,
  status: true,
  timeControl: true,
  players: true,
  positionFen: true,
  halfMoveCount: true,
  lastMoveUci: true,
  clock: true,
  drawOfferedBy: true,
  drawBlocked: true,
  result: true,
  rematchOfferedBy: true,
  rematchGameId: true,
  presence: true,
} satisfies Record<keyof GameSnapshot, true>;
