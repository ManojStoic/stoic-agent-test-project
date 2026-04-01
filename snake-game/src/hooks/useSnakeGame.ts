import { useCallback, useEffect, useRef, useState } from 'react';
import type { Direction, Egg, GameState, Point } from '../types';

const GRID_SIZE = 20;
const INITIAL_SPEED_MS = 150;
const SPEED_INCREMENT = 8;
const MAX_EGGS = 3;
const EGGS_PER_LEVEL = 5;
const POINTS_PER_EGG = 10;
const HIGH_SCORE_KEY = 'snakeEggHighScore';

let eggIdCounter = 0;

function randomPosition(grid: number, exclude: Point[]): Point {
  let pos: Point;
  do {
    pos = {
      x: Math.floor(Math.random() * grid),
      y: Math.floor(Math.random() * grid),
    };
  } while (exclude.some((p) => p.x === pos.x && p.y === pos.y));
  return pos;
}

function spawnEgg(grid: number, occupied: Point[]): Egg {
  return {
    id: ++eggIdCounter,
    position: randomPosition(grid, occupied),
    variant: Math.floor(Math.random() * 5),
  };
}

function getInitialState(): GameState {
  const highScore = parseInt(localStorage.getItem(HIGH_SCORE_KEY) ?? '0', 10);
  const snake: Point[] = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 },
  ];
  const egg = spawnEgg(GRID_SIZE, snake);
  return {
    snake,
    eggs: [egg],
    direction: 'RIGHT',
    nextDirection: 'RIGHT',
    score: 0,
    highScore,
    level: 1,
    eggsEaten: 0,
    status: 'IDLE',
    gridSize: GRID_SIZE,
  };
}

function moveSnake(state: GameState): GameState {
  const { snake, eggs, nextDirection, score, highScore, eggsEaten } = state;
  const head = snake[0];

  const dir = nextDirection;
  const newHead: Point = {
    x: dir === 'LEFT' ? head.x - 1 : dir === 'RIGHT' ? head.x + 1 : head.x,
    y: dir === 'UP' ? head.y - 1 : dir === 'DOWN' ? head.y + 1 : head.y,
  };

  // Wall collision
  if (
    newHead.x < 0 ||
    newHead.x >= GRID_SIZE ||
    newHead.y < 0 ||
    newHead.y >= GRID_SIZE
  ) {
    const newHighScore = Math.max(score, highScore);
    localStorage.setItem(HIGH_SCORE_KEY, String(newHighScore));
    return { ...state, status: 'GAME_OVER', highScore: newHighScore };
  }

  // Self collision (skip tail since it will move)
  if (snake.slice(0, -1).some((p) => p.x === newHead.x && p.y === newHead.y)) {
    const newHighScore = Math.max(score, highScore);
    localStorage.setItem(HIGH_SCORE_KEY, String(newHighScore));
    return { ...state, status: 'GAME_OVER', highScore: newHighScore };
  }

  // Check egg collision
  const eatenEggIndex = eggs.findIndex(
    (e) => e.position.x === newHead.x && e.position.y === newHead.y
  );
  const ateEgg = eatenEggIndex !== -1;

  const newSnake = ateEgg ? [newHead, ...snake] : [newHead, ...snake.slice(0, -1)];
  const newEggsEaten = eggsEaten + (ateEgg ? 1 : 0);
  const newLevel = Math.floor(newEggsEaten / EGGS_PER_LEVEL) + 1;
  const newScore = score + (ateEgg ? POINTS_PER_EGG * newLevel : 0);

  let newEggs = ateEgg
    ? eggs.filter((_, i) => i !== eatenEggIndex)
    : eggs;

  // Ensure we maintain MAX_EGGS on the board
  const occupied = [...newSnake, ...newEggs.map((e) => e.position)];
  while (newEggs.length < MAX_EGGS) {
    newEggs = [...newEggs, spawnEgg(GRID_SIZE, occupied)];
  }

  const newHighScore = Math.max(newScore, highScore);
  if (newHighScore > highScore) {
    localStorage.setItem(HIGH_SCORE_KEY, String(newHighScore));
  }

  return {
    ...state,
    snake: newSnake,
    eggs: newEggs,
    direction: dir,
    score: newScore,
    highScore: newHighScore,
    level: newLevel,
    eggsEaten: newEggsEaten,
    status: 'RUNNING',
  };
}

const OPPOSITE: Record<Direction, Direction> = {
  UP: 'DOWN',
  DOWN: 'UP',
  LEFT: 'RIGHT',
  RIGHT: 'LEFT',
};

export function useSnakeGame() {
  const [state, setState] = useState<GameState>(getInitialState);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const speed = Math.max(60, INITIAL_SPEED_MS - (state.level - 1) * SPEED_INCREMENT);

  const tick = useCallback(() => {
    setState((prev) => {
      if (prev.status !== 'RUNNING') return prev;
      return moveSnake(prev);
    });
  }, []);

  // Start / stop interval based on status & speed
  useEffect(() => {
    if (state.status === 'RUNNING') {
      intervalRef.current = setInterval(tick, speed);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [state.status, speed, tick]);

  // Keyboard input
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const dirMap: Record<string, Direction> = {
        ArrowUp: 'UP',
        ArrowDown: 'DOWN',
        ArrowLeft: 'LEFT',
        ArrowRight: 'RIGHT',
        w: 'UP',
        s: 'DOWN',
        a: 'LEFT',
        d: 'RIGHT',
      };

      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        setState((prev) => {
          if (prev.status === 'IDLE' || prev.status === 'GAME_OVER') {
            return { ...getInitialState(), status: 'RUNNING', highScore: prev.highScore };
          }
          if (prev.status === 'RUNNING') return { ...prev, status: 'PAUSED' };
          if (prev.status === 'PAUSED') return { ...prev, status: 'RUNNING' };
          return prev;
        });
        return;
      }

      const newDir = dirMap[e.key];
      if (!newDir) return;
      e.preventDefault();

      setState((prev) => {
        if (prev.status !== 'RUNNING' && prev.status !== 'PAUSED') return prev;
        if (OPPOSITE[newDir] === prev.direction) return prev;
        return { ...prev, nextDirection: newDir };
      });
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const startGame = useCallback(() => {
    setState((prev) => ({ ...getInitialState(), status: 'RUNNING', highScore: prev.highScore }));
  }, []);

  const pauseGame = useCallback(() => {
    setState((prev) =>
      prev.status === 'RUNNING'
        ? { ...prev, status: 'PAUSED' }
        : prev.status === 'PAUSED'
        ? { ...prev, status: 'RUNNING' }
        : prev
    );
  }, []);

  const setDirection = useCallback((dir: Direction) => {
    setState((prev) => {
      if (prev.status !== 'RUNNING') return prev;
      if (OPPOSITE[dir] === prev.direction) return prev;
      return { ...prev, nextDirection: dir };
    });
  }, []);

  return { state, startGame, pauseGame, setDirection };
}
