export const CONTRACT_VERSION = '0.1.0';

export type Color = 'white' | 'black';

export type GameStatus = 'active' | 'ended' | 'aborted';

export type EndReason =
  | 'mate'
  | 'resign'
  | 'timeout'
  | 'draw_agreement'
  | 'stalemate'
  | 'insufficient_material'
  | 'threefold_repetition'
  | 'fifty_move_rule'
  | 'timeout_vs_insufficient_material';

export type ErrorCode =
  | 'auth.unauthenticated'
  | 'game.not_found'
  | 'game.invalid_message'
  | 'game.not_your_turn'
  | 'game.illegal_move'
  | 'game.over'
  | 'game.not_started'
  | 'game.cancel_not_allowed'
  | 'game.draw_offer_blocked'
  | 'game.no_offer'
  | 'game.rematch_not_allowed'
  | 'game.opponent_offline'
  | 'game.player_has_active_game'
  | 'game.internal_error';

export const ERROR_CODES = [
  'auth.unauthenticated',
  'game.not_found',
  'game.invalid_message',
  'game.not_your_turn',
  'game.illegal_move',
  'game.over',
  'game.not_started',
  'game.cancel_not_allowed',
  'game.draw_offer_blocked',
  'game.no_offer',
  'game.rematch_not_allowed',
  'game.opponent_offline',
  'game.player_has_active_game',
  'game.internal_error',
] as const satisfies readonly ErrorCode[];

export type RetryAfter = 'own_half_move';

export interface GameErrorDetails {
  retryAfter?: RetryAfter;
}

export interface GameError {
  code: ErrorCode;
  message: string;
  details?: GameErrorDetails;
}

export interface TimeControl {
  baseSeconds: number;
  incrementSeconds: number;
}

export interface PlayerCard {
  nickname: string;
  rating: number | null;
}

export interface Players {
  white: PlayerCard;
  black: PlayerCard;
}

export interface Clock {
  whiteRemainingMs: number;
  blackRemainingMs: number;
  running: Color | null;
  abortRemainingMs: number | null;
}

export interface Result {
  endReason: EndReason;
  winnerColor: Color | null;
}

export interface Presence {
  white: boolean;
  black: boolean;
}

export interface DrawBlocked {
  white: boolean;
  black: boolean;
}

export interface GameSnapshot {
  gameId: string;
  status: GameStatus;
  timeControl: TimeControl;
  players: Players;
  positionFen: string;
  halfMoveCount: number;
  lastMoveUci: string | null;
  clock: Clock;
  drawOfferedBy: Color | null;
  drawBlocked: DrawBlocked;
  result: Result | null;
  rematchOfferedBy: Color | null;
  rematchGameId: string | null;
  presence: Presence;
}

export interface AckOk {
  ok: true;
  snapshot: GameSnapshot;
}

export interface AckRejected {
  ok: false;
  error: GameError;
  snapshot?: GameSnapshot;
}

export type Ack = AckOk | AckRejected;

export interface JoinAckOk extends AckOk {
  you: Color;
}

export type JoinAck = JoinAckOk | AckRejected;

export interface GamePayload {
  gameId: string;
}

export type JoinPayload = GamePayload;

export interface CommandPayload extends GamePayload {
  commandId: string;
}

export interface MovePayload extends CommandPayload {
  uci: string;
}

export interface PresencePush {
  gameId: string;
  presence: Presence;
}

export type AckCallback<T> = (response: T) => void;

export interface ClientToServerEvents {
  'game:join': (payload: JoinPayload, ack: AckCallback<JoinAck>) => void;
  'game:move': (payload: MovePayload, ack: AckCallback<Ack>) => void;
  'game:resign': (payload: CommandPayload, ack: AckCallback<Ack>) => void;
  'game:cancel': (payload: CommandPayload, ack: AckCallback<Ack>) => void;
  'game:offer_draw': (payload: CommandPayload, ack: AckCallback<Ack>) => void;
  'game:accept_draw': (payload: CommandPayload, ack: AckCallback<Ack>) => void;
  'game:decline_draw': (payload: CommandPayload, ack: AckCallback<Ack>) => void;
  'game:offer_rematch': (payload: CommandPayload, ack: AckCallback<Ack>) => void;
  'game:accept_rematch': (payload: CommandPayload, ack: AckCallback<Ack>) => void;
  'game:close_rematch': (payload: CommandPayload, ack: AckCallback<Ack>) => void;
}

export interface ServerToClientEvents {
  'game:snapshot': (snapshot: GameSnapshot) => void;
  'game:presence': (push: PresencePush) => void;
}
