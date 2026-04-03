# Game Architecture Overview

## 1. Project Purpose
This test application serves as a sandbox for experimenting with game‑development patterns using modern web technologies (React, TypeScript, Vite, etc.). It showcases a small, interactive game loop, state management, and asset handling.

## 2. Core Components

| Layer | Responsibility | Tech Stack |
|-------|----------------|------------|
| **Presentation** | UI rendering, input handling, and visual effects | React + TSX, CSS Modules |
| **Game Engine** | Core game loop, physics, collision detection | Custom JavaScript engine (requestAnimationFrame), Matter‑JS for physics |
| **State Management** | Global game state, persistence, event bus | Zustand or React Context |
| **Asset Pipeline** | Loading textures, audio, level data | Vite asset handling, JSON level files |
| **Testing** | Unit, integration, and end‑to‑end tests | Jest + React Testing Library, Playwright |

## 3. File Structure

```
src/
├─ components/        # UI components (GameCanvas, HUD, etc.)
├─ engine/            # Game loop, physics, entity system
├─ state/             # Zustand or Context stores
├─ assets/            # Images, sounds, level JSON
├─ tests/             # Test suites
└─ index.tsx          # App entry point
```

## 4. Development Workflow

1. **Branch**: `feat/<feature-name>`
2. **Implement**: Write unit tests first (TDD), then code.
3. **Lint & Format**: `npm run lint` and `npm run format`.
4. **CI**: GitHub Actions run tests and build.
5. **Deploy**: Vite build to `dist/`, preview locally with `npm run preview`.

## 5. Extensibility

- Add new entities via the entity‑component system.
- Swap physics engine if needed.
- Plug in a 3D renderer (Three.js) for future experiments.

---

Feel free to adapt or expand this document as the project evolves.
