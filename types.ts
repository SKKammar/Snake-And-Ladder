
export interface Player {
  id: number;
  position: number;
  color: string;
}

export enum GameStatus {
  NotStarted,
  InProgress,
  Finished,
}
