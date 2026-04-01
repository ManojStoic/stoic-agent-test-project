# stoic-agent-test-project

My first test project using copilot agent

## 🐍 Snake Egg Feast

A browser-based **Snake game** where the snake swallows colourful eggs, built with a modern tech stack.

### Tech Stack

| Layer | Technology |
|---|---|
| Language | TypeScript 5 |
| UI Framework | React 19 |
| Build Tool | Vite 8 |
| Rendering | HTML5 Canvas API |
| State Management | Custom React hooks |

### Features

- 🥚 **3 eggs** always present on the board in randomised positions with 5 colour variants
- 🐍 Snake grows by 1 segment each time it swallows an egg
- ⚡ **Speed increases** every 5 eggs eaten (level progression)
- 🏆 **High score** persisted in `localStorage`
- ⌨️ Keyboard controls: Arrow keys or WASD · Space/Enter to start/pause
- 📱 On-screen D-pad for touch/mobile devices
- 👁️ Animated snake eyes that follow the direction of movement
- 💡 Neon dark-mode UI

### Getting Started

```bash
cd snake-game
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
cd snake-game
npm run build
npm run preview
```
