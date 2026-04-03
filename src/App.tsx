import { useState } from "react";
import {
  BOARD_HEIGHT,
  BOARD_WIDTH,
  attackUnit,
  createInitialGameState,
  endPlayerTurn,
  getAttackPreview,
  getMoveTargets,
  getTerrain,
  getUnitAt,
  moveSelectedUnit,
  positionKey,
  selectUnit,
  samePosition,
} from "./game/logic";
import type { ActionMode, Position, Unit } from "./game/types";

export function App() {
  const [game, setGame] = useState(createInitialGameState);

  const playerUnits = game.units.filter((unit) => unit.team === "player");
  const enemyUnits = game.units.filter((unit) => unit.team === "enemy");
  const selectedUnit =
    game.units.find((unit) => unit.id === game.selectedUnitId) ?? null;
  const moveTargets =
    selectedUnit && game.phase === "player" && !selectedUnit.moved
      ? getMoveTargets(game, selectedUnit.id)
      : [];

  function setMode(mode: ActionMode) {
    setGame((current) => {
      const activeUnit =
        current.units.find((unit) => unit.id === current.selectedUnitId) ?? null;

      if (!activeUnit) {
        return { ...current, message: "Select a unit first." };
      }

      if (mode === "move" && activeUnit.moved) {
        return { ...current, message: `${activeUnit.name} already moved.` };
      }

      if (mode === "attack" && activeUnit.acted) {
        return { ...current, message: `${activeUnit.name} already fired.` };
      }

      return {
        ...current,
        mode,
        message:
          mode === "move"
            ? `${activeUnit.name} is repositioning.`
            : `${activeUnit.name} is lining up a shot.`,
      };
    });
  }

  function handleTileClick(position: Position) {
    setGame((current) => {
      const clickedUnit = getUnitAt(current, position);

      if (clickedUnit?.team === "player") {
        return selectUnit(current, clickedUnit.id);
      }

      if (current.phase !== "player") {
        return current;
      }

      if (!current.selectedUnitId) {
        return { ...current, message: "Select a unit first." };
      }

      if (clickedUnit?.team === "enemy") {
        if (current.mode !== "attack") {
          return { ...current, message: "Switch to attack mode to fire." };
        }

        return attackUnit(current, current.selectedUnitId, clickedUnit.id);
      }

      if (current.mode === "move") {
        return moveSelectedUnit(current, position);
      }

      return { ...current, message: "Switch to move mode to reposition." };
    });
  }

  function handleEndTurn() {
    setGame((current) => endPlayerTurn(current));
  }

  function handleReset() {
    setGame(createInitialGameState());
  }

  function getUnitStatus(unit: Unit) {
    if (!unit.isAlive) {
      return "Down";
    }

    if (unit.moved && unit.acted) {
      return "Spent";
    }

    if (unit.moved) {
      return "Moved";
    }

    if (unit.acted) {
      return "Fired";
    }

    return "Ready";
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Bare-Bones Tactical Shooter</p>
          <h1>Depot Skirmish</h1>
          <p className="subtitle">
            Move into cover, take shots, and clear the enemy squad.
          </p>
        </div>
        <div className="status-strip">
          <div className="status-card">
            <span className="status-label">Round</span>
            <strong>{game.round}</strong>
          </div>
          <div className="status-card">
            <span className="status-label">Phase</span>
            <strong>{game.phase === "player" ? "Player" : "Enemy"}</strong>
          </div>
          <div className="status-card">
            <span className="status-label">Objective</span>
            <strong>{game.winner ? "Resolved" : "Eliminate hostiles"}</strong>
          </div>
        </div>
      </header>

      <main className="layout">
        <section className="panel board-panel">
          <div className="panel-header">
            <div>
              <h2>Battlefield</h2>
              <p>{game.message}</p>
            </div>
            <div className="mode-toggle">
              <button
                type="button"
                className={game.mode === "move" ? "active" : ""}
                onClick={() => setMode("move")}
              >
                Move
              </button>
              <button
                type="button"
                className={game.mode === "attack" ? "active" : ""}
                onClick={() => setMode("attack")}
              >
                Attack
              </button>
            </div>
          </div>

          <div
            className="board-grid"
            style={{
              gridTemplateColumns: `repeat(${BOARD_WIDTH}, minmax(0, 1fr))`,
            }}
          >
            {Array.from({ length: BOARD_HEIGHT * BOARD_WIDTH }, (_, index) => {
              const x = index % BOARD_WIDTH;
              const y = Math.floor(index / BOARD_WIDTH);
              const position = { x, y };
              const terrain = getTerrain(position);
              const unit = getUnitAt(game, position);
              const preview =
                selectedUnit && unit?.team === "enemy"
                  ? getAttackPreview(game, selectedUnit.id, unit.id)
                  : null;
              const classes = [
                "tile",
                `tile-${terrain}`,
                unit ? `tile-${unit.team}` : "",
                selectedUnit && unit?.id === selectedUnit.id ? "selected" : "",
                moveTargets.some((target) => samePosition(target, position))
                  ? "move-target"
                  : "",
                preview?.canAttack ? "attack-target" : "",
              ]
                .filter(Boolean)
                .join(" ");

              return (
                <button
                  key={positionKey(position)}
                  type="button"
                  className={classes}
                  onClick={() => handleTileClick(position)}
                >
                  <span className="tile-coord">
                    {String.fromCharCode(65 + y)}
                    {x + 1}
                  </span>
                  {terrain === "cover" && <span className="tile-tag">CVR</span>}
                  {terrain === "wall" && <span className="tile-tag">WALL</span>}
                  {preview?.canAttack && (
                    <span className="tile-hit">{preview.hitChance}%</span>
                  )}
                  {unit && (
                    <span className={`unit-token ${unit.team}`}>
                      <strong>{unit.name.slice(0, 2).toUpperCase()}</strong>
                      <span>{unit.hp}</span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="legend">
            <span>Player = teal</span>
            <span>Enemy = red</span>
            <span>CVR = cover</span>
            <span>WALL = blocks movement and shots</span>
          </div>
        </section>

        <aside className="sidebar">
          <section className="panel">
            <h2>Selected Unit</h2>
            {selectedUnit ? (
              <div className="selected-unit">
                <strong>{selectedUnit.name}</strong>
                <span>HP {selectedUnit.hp}/{selectedUnit.maxHp}</span>
                <span>Move {selectedUnit.moveRange}</span>
                <span>Range {selectedUnit.attackRange}</span>
                <span>Aim {selectedUnit.accuracy}%</span>
                <span>Status {getUnitStatus(selectedUnit)}</span>
              </div>
            ) : (
              <p className="muted">Select a player unit to move or attack.</p>
            )}

            <div className="action-row">
              <button type="button" onClick={handleEndTurn} disabled={game.phase !== "player" || Boolean(game.winner)}>
                End Turn
              </button>
              <button type="button" className="secondary" onClick={handleReset}>
                Restart
              </button>
            </div>

            {game.winner && (
              <p className="winner-banner">
                {game.winner === "player" ? "Player squad wins." : "Enemy squad wins."}
              </p>
            )}
          </section>

          <section className="panel">
            <h2>Player Squad</h2>
            <div className="unit-list">
              {playerUnits.map((unit) => (
                <button
                  key={unit.id}
                  type="button"
                  className={`unit-card ${selectedUnit?.id === unit.id ? "active" : ""}`}
                  onClick={() => setGame((current) => selectUnit(current, unit.id))}
                >
                  <strong>{unit.name}</strong>
                  <span>HP {unit.hp}/{unit.maxHp}</span>
                  <span>{getUnitStatus(unit)}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="panel">
            <h2>Enemy Squad</h2>
            <div className="unit-list">
              {enemyUnits.map((unit) => (
                <div key={unit.id} className="unit-card enemy-card">
                  <strong>{unit.name}</strong>
                  <span>HP {unit.hp}/{unit.maxHp}</span>
                  <span>{getUnitStatus(unit)}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="panel">
            <h2>Combat Log</h2>
            <div className="log-list">
              {game.log.slice().reverse().map((entry) => (
                <div key={entry.id} className={`log-entry ${entry.team}`}>
                  <strong>{entry.team.toUpperCase()}</strong>
                  <span>{entry.text}</span>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </main>
    </div>
  );
}
