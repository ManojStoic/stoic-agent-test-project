import { useEffect, useRef } from 'react';
import type { GameState } from '../types';

const CELL = 24; // px per grid cell
const BORDER_RADIUS = 4;

const EGG_COLORS = [
  ['#ffeb3b', '#f9a825'], // yellow
  ['#f48fb1', '#c2185b'], // pink
  ['#80cbc4', '#00695c'], // teal
  ['#ce93d8', '#6a1b9a'], // purple
  ['#ffcc80', '#e65100'], // orange
];

const SNAKE_HEAD_COLOR = '#00e676';
const SNAKE_BODY_COLOR = '#00c853';
const SNAKE_OUTLINE = '#1b5e20';
const GRID_COLOR = 'rgba(255,255,255,0.04)';
const BG_COLOR = '#0d1117';

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

interface Props {
  state: GameState;
}

export default function GameCanvas({ state }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { snake, eggs, gridSize, status } = state;

  const canvasSize = gridSize * CELL;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background
    ctx.fillStyle = BG_COLOR;
    ctx.fillRect(0, 0, canvasSize, canvasSize);

    // Grid lines
    ctx.strokeStyle = GRID_COLOR;
    ctx.lineWidth = 1;
    for (let i = 0; i <= gridSize; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL, 0);
      ctx.lineTo(i * CELL, canvasSize);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * CELL);
      ctx.lineTo(canvasSize, i * CELL);
      ctx.stroke();
    }

    // Eggs
    eggs.forEach((egg) => {
      const { x, y } = egg.position;
      const [fillTop, fillBottom] = EGG_COLORS[egg.variant % EGG_COLORS.length];

      const gradient = ctx.createRadialGradient(
        x * CELL + CELL * 0.35,
        y * CELL + CELL * 0.3,
        CELL * 0.05,
        x * CELL + CELL / 2,
        y * CELL + CELL / 2,
        CELL * 0.55
      );
      gradient.addColorStop(0, fillTop);
      gradient.addColorStop(1, fillBottom);

      // Egg shape (ellipse)
      ctx.save();
      ctx.translate(x * CELL + CELL / 2, y * CELL + CELL / 2);
      ctx.beginPath();
      ctx.ellipse(0, 0, CELL * 0.38, CELL * 0.44, 0, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();

      // Shine
      ctx.beginPath();
      ctx.ellipse(-CELL * 0.1, -CELL * 0.12, CELL * 0.1, CELL * 0.06, -0.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.fill();
      ctx.restore();
    });

    // Snake
    snake.forEach((seg, idx) => {
      const isHead = idx === 0;
      const padding = isHead ? 1 : 2;
      const x = seg.x * CELL + padding;
      const y = seg.y * CELL + padding;
      const size = CELL - padding * 2;

      // Body gradient
      const g = ctx.createLinearGradient(x, y, x + size, y + size);
      g.addColorStop(0, isHead ? SNAKE_HEAD_COLOR : SNAKE_BODY_COLOR);
      g.addColorStop(1, isHead ? '#00c853' : '#2e7d32');

      ctx.fillStyle = g;
      roundRect(ctx, x, y, size, size, BORDER_RADIUS + (isHead ? 2 : 0));
      ctx.fill();

      // Outline
      ctx.strokeStyle = SNAKE_OUTLINE;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Eyes on head
      if (isHead) {
        const { direction } = state;
        const eyeRadius = CELL * 0.08;
        const pupilRadius = CELL * 0.045;
        const offset = CELL * 0.2;
        const eyeOffsets: [number, number][] =
          direction === 'RIGHT'
            ? [[CELL * 0.62, CELL * 0.28], [CELL * 0.62, CELL * 0.72]]
            : direction === 'LEFT'
            ? [[CELL * 0.38, CELL * 0.28], [CELL * 0.38, CELL * 0.72]]
            : direction === 'UP'
            ? [[CELL * 0.28, CELL * 0.38], [CELL * 0.72, CELL * 0.38]]
            : [[CELL * 0.28, CELL * 0.62], [CELL * 0.72, CELL * 0.62]];

        eyeOffsets.forEach(([ex, ey]) => {
          ctx.beginPath();
          ctx.arc(seg.x * CELL + ex, seg.y * CELL + ey, eyeRadius, 0, Math.PI * 2);
          ctx.fillStyle = '#fff';
          ctx.fill();

          const pupilShift = offset * 0.3;
          const px =
            direction === 'RIGHT'
              ? pupilShift
              : direction === 'LEFT'
              ? -pupilShift
              : 0;
          const py =
            direction === 'DOWN'
              ? pupilShift
              : direction === 'UP'
              ? -pupilShift
              : 0;

          ctx.beginPath();
          ctx.arc(
            seg.x * CELL + ex + px,
            seg.y * CELL + ey + py,
            pupilRadius,
            0,
            Math.PI * 2
          );
          ctx.fillStyle = '#111';
          ctx.fill();
        });
      }
    });

    // Dim overlay when paused
    if (status === 'PAUSED') {
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(0, 0, canvasSize, canvasSize);
      ctx.fillStyle = '#fff';
      ctx.font = `bold ${CELL * 1.4}px monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('PAUSED', canvasSize / 2, canvasSize / 2);
    }
  }, [snake, eggs, gridSize, status, state, canvasSize]);

  return (
    <canvas
      ref={canvasRef}
      width={canvasSize}
      height={canvasSize}
      style={{
        display: 'block',
        borderRadius: '8px',
        boxShadow: '0 0 32px rgba(0,230,118,0.25), 0 0 8px rgba(0,0,0,0.8)',
        border: '2px solid rgba(0,230,118,0.3)',
      }}
    />
  );
}
