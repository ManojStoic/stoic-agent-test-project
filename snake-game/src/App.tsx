import './App.css';
import GameCanvas from './components/GameCanvas';
import DPad from './components/DPad';
import { useSnakeGame } from './hooks/useSnakeGame';

function App() {
  const { state, startGame, pauseGame, setDirection } = useSnakeGame();
  const { score, highScore, level, eggsEaten, status } = state;

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">
          <span className="snake-icon">🐍</span> Snake Egg Feast
        </h1>
        <p className="app-subtitle">React · TypeScript · Vite · Canvas</p>
      </header>

      <div className="game-layout">
        {/* Stats sidebar */}
        <aside className="stats-panel">
          <div className="stat-card">
            <span className="stat-label">Score</span>
            <span className="stat-value accent">{score}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Best</span>
            <span className="stat-value">{highScore}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Level</span>
            <span className="stat-value">{level}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Eggs</span>
            <span className="stat-value">{eggsEaten}</span>
          </div>

          <div className="controls-hint">
            <p className="hint-title">Controls</p>
            <p>↑ ↓ ← → or W A S D</p>
            <p>Space / Enter — start / pause</p>
          </div>
        </aside>

        {/* Canvas area */}
        <div className="canvas-wrapper">
          <GameCanvas state={state} />

          {/* Overlay screens */}
          {status === 'IDLE' && (
            <div className="overlay">
              <div className="overlay-card">
                <div className="overlay-emoji">🥚🐍🥚</div>
                <h2>Snake Egg Feast</h2>
                <p>Swallow eggs to grow and score points!</p>
                <p className="small">3 eggs are always on the board</p>
                <button className="btn-primary" onClick={startGame}>
                  Start Game
                </button>
              </div>
            </div>
          )}

          {status === 'GAME_OVER' && (
            <div className="overlay">
              <div className="overlay-card danger">
                <div className="overlay-emoji">💥</div>
                <h2>Game Over</h2>
                <p className="big-score">{score} pts</p>
                {score >= highScore && score > 0 && (
                  <p className="new-best">🏆 New Best!</p>
                )}
                <p className="small">Eggs eaten: {eggsEaten} &nbsp;·&nbsp; Level: {level}</p>
                <button className="btn-primary" onClick={startGame}>
                  Play Again
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile D-Pad */}
      <DPad onDirection={setDirection} onAction={pauseGame} />

      {status === 'RUNNING' && (
        <button className="btn-secondary pause-btn" onClick={pauseGame}>
          ⏸ Pause
        </button>
      )}
    </div>
  );
}

export default App;
