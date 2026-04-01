export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export interface Point {
  x: number;
  y: number;
}

export interface Egg {
  position: Point;
  id: number;
  /** visual variant for colour variety */
  variant: number;
}

export type GameStatus = 'IDLE' | 'RUNNING' | 'PAUSED' | 'GAME_OVER';

export interface GameState {
  snake: Point[];
  eggs: Egg[];
  direction: Direction;
  nextDirection: Direction;
  score: number;
  highScore: number;
  level: number;
  eggsEaten: number;
  status: GameStatus;
  gridSize: number;
}
