import type {
  ClientToServerEvents,
  GameSnapshot,
  ServerToClientEvents,
} from '@chessboost/contracts';

export type GameGatewayClientEvents = ClientToServerEvents;
export type GameGatewayServerEvents = ServerToClientEvents;
export type GameSnapshotDto = GameSnapshot;
