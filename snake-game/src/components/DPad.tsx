import type { Direction } from '../types';

interface Props {
  onDirection: (dir: Direction) => void;
  onAction: () => void;
}

export default function DPad({ onDirection, onAction }: Props) {
  return (
    <div className="dpad-container">
      <button className="dpad-btn" onPointerDown={() => onDirection('UP')} aria-label="Up">
        ▲
      </button>
      <div className="dpad-row">
        <button className="dpad-btn" onPointerDown={() => onDirection('LEFT')} aria-label="Left">
          ◀
        </button>
        <button className="dpad-btn" onPointerDown={onAction} aria-label="Pause">
          ⏸
        </button>
        <button className="dpad-btn" onPointerDown={() => onDirection('RIGHT')} aria-label="Right">
          ▶
        </button>
      </div>
      <button className="dpad-btn" onPointerDown={() => onDirection('DOWN')} aria-label="Down">
        ▼
      </button>
    </div>
  );
}
