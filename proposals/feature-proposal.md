# Feature Proposals

## 1. Add a Dark Mode Toggle

*Description*: Allow users to switch between light and dark UI themes.

*Benefits*: Improves accessibility and user experience in low‑light environments.

*Implementation*: Add a `theme` state in `App.tsx`, persist preference in `localStorage`, and use CSS variables.

## 2. Persist Game State to Local Storage

*Description*: Save the current game board so players can resume after a page refresh.

*Benefits*: Enhances user retention and reduces frustration.

*Implementation*: Serialize the `game` object and store it in `localStorage` on every state change.

## 3. Add Unit Abilities System

*Description*: Introduce special abilities for units (e.g., heal, shield, area‑damage).

*Benefits*: Adds strategic depth and differentiates unit types.

*Implementation*: Extend the `Unit` type, update the game logic to handle ability activation.

---

*Prepared by the coding assistant.*