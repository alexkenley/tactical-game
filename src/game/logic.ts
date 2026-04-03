import { clamp } from "../utils/helpers";
import type { AttackPreview, GameState, Position, Terrain, Team, Unit } from "./types";

export const BOARD_LAYOUT = [
  "..C...#.",
  ".#...C..",
  "...C....",
  "..#...C.",
  ".C....#.",
  "...#....",
  "..C...C.",
  ".#....C.",
];

export const BOARD_WIDTH = BOARD_LAYOUT[0].length;
export const BOARD_HEIGHT = BOARD_LAYOUT.length;

const STARTING_UNITS: Unit[] = [
  {
    id: "alpha",
    name: "Alpha",
    team: "player",
    hp: 6,
    maxHp: 6,
    moveRange: 3,
    attackRange: 4,
    damage: 3,
    accuracy: 78,
    position: { x: 0, y: 1 },
    moved: false,
    acted: false,
    isAlive: true,
  },
  {
    id: "bravo",
    name: "Bravo",
    team: "player",
    hp: 5,
    maxHp: 5,
    moveRange: 3,
    attackRange: 5,
    damage: 2,
    accuracy: 84,
    position: { x: 1, y: 6 },
    moved: false,
    acted: false,
    isAlive: true,
  },
  {
    id: "bandit",
    name: "Bandit",
    team: "enemy",
    hp: 5,
    maxHp: 5,
    moveRange: 3,
    attackRange: 4,
    damage: 2,
    accuracy: 72,
    position: { x: 7, y: 1 },
    moved: false,
    acted: false,
    isAlive: true,
  },
  {
    id: "specter",
    name: "Specter",
    team: "enemy",
    hp: 6,
    maxHp: 6,
    moveRange: 2,
    attackRange: 5,
    damage: 3,
    accuracy: 76,
    position: { x: 6, y: 6 },
    moved: false,
    acted: false,
    isAlive: true,
  },
];

const DIRECTIONS = [
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
];

export function positionKey(position: Position): string {
  return `${position.x},${position.y}`;
}

export function samePosition(left: Position, right: Position): boolean {
  return left.x === right.x && left.y === right.y;
}

export function createInitialGameState(): GameState {
  return {
    round: 1,
    phase: "player",
    mode: "move",
    selectedUnitId: null,
    winner: null,
    message: "Select a unit and clear the enemy squad.",
    units: STARTING_UNITS.map((unit) => ({
      ...unit,
      position: { ...unit.position },
    })),
    log: [
      {
        id: "log-0",
        team: "system",
        text: "Mission start. Player squad has initiative.",
      },
    ],
  };
}

export function getTerrain(position: Position): Terrain {
  const symbol = BOARD_LAYOUT[position.y]?.[position.x];

  if (symbol === "#") {
    return "wall";
  }

  if (symbol === "C") {
    return "cover";
  }

  return "floor";
}

function isInsideBoard(position: Position): boolean {
  return (
    position.x >= 0 &&
    position.x < BOARD_WIDTH &&
    position.y >= 0 &&
    position.y < BOARD_HEIGHT
  );
}

export function getUnitAt(state: GameState, position: Position): Unit | null {
  return (
    state.units.find(
      (unit) => unit.isAlive && samePosition(unit.position, position)
    ) ?? null
  );
}

function getUnitById(state: GameState, unitId: string): Unit | null {
  return state.units.find((unit) => unit.id === unitId) ?? null;
}

function updateUnit(state: GameState, unitId: string, updater: (unit: Unit) => Unit): GameState {
  return {
    ...state,
    units: state.units.map((unit) => (unit.id === unitId ? updater(unit) : unit)),
  };
}

function addLog(state: GameState, team: Team | "system", text: string): GameState {
  return {
    ...state,
    log: [
      ...state.log,
      {
        id: `log-${state.log.length}`,
        team,
        text,
      },
    ],
  };
}

function getDistance(from: Position, to: Position): number {
  return Math.abs(from.x - to.x) + Math.abs(from.y - to.y);
}

function hasLineOfSight(from: Position, to: Position): boolean {
  let x = from.x;
  let y = from.y;
  const dx = Math.abs(to.x - from.x);
  const dy = Math.abs(to.y - from.y);
  const stepX = from.x < to.x ? 1 : -1;
  const stepY = from.y < to.y ? 1 : -1;
  let error = dx - dy;

  while (x !== to.x || y !== to.y) {
    const twiceError = error * 2;

    if (twiceError > -dy) {
      error -= dy;
      x += stepX;
    }

    if (twiceError < dx) {
      error += dx;
      y += stepY;
    }

    if (x === to.x && y === to.y) {
      break;
    }

    if (getTerrain({ x, y }) === "wall") {
      return false;
    }
  }

  return true;
}

export function getMoveTargets(state: GameState, unitId: string): Position[] {
  const unit = getUnitById(state, unitId);

  if (!unit || !unit.isAlive) {
    return [];
  }

  const visited = new Set([positionKey(unit.position)]);
  const queue = [{ position: unit.position, steps: 0 }];
  const targets: Position[] = [];

  while (queue.length > 0) {
    const current = queue.shift();

    if (!current || current.steps === unit.moveRange) {
      continue;
    }

    for (const direction of DIRECTIONS) {
      const next = {
        x: current.position.x + direction.x,
        y: current.position.y + direction.y,
      };

      if (!isInsideBoard(next) || visited.has(positionKey(next))) {
        continue;
      }

      if (getTerrain(next) === "wall") {
        continue;
      }

      const occupyingUnit = getUnitAt(state, next);
      if (occupyingUnit && occupyingUnit.id !== unit.id) {
        continue;
      }

      visited.add(positionKey(next));
      queue.push({ position: next, steps: current.steps + 1 });
      targets.push(next);
    }
  }

  return targets;
}

export function getAttackPreview(
  state: GameState,
  attackerId: string,
  targetId: string
): AttackPreview {
  const attacker = getUnitById(state, attackerId);
  const target = getUnitById(state, targetId);

  if (!attacker || !target || !attacker.isAlive || !target.isAlive) {
    return { canAttack: false, hitChance: 0, reason: "Invalid target" };
  }

  if (attacker.team === target.team) {
    return { canAttack: false, hitChance: 0, reason: "Friendly target" };
  }

  const distance = getDistance(attacker.position, target.position);
  if (distance > attacker.attackRange) {
    return { canAttack: false, hitChance: 0, reason: "Out of range" };
  }

  if (!hasLineOfSight(attacker.position, target.position)) {
    return { canAttack: false, hitChance: 0, reason: "Line of sight blocked" };
  }

  const coverPenalty = getTerrain(target.position) === "cover" ? 18 : 0;
  const distancePenalty = Math.max(0, distance - 2) * 8;
  const hitChance = clamp(attacker.accuracy - coverPenalty - distancePenalty, 25, 95);

  return { canAttack: true, hitChance };
}

export function selectUnit(state: GameState, unitId: string): GameState {
  const unit = getUnitById(state, unitId);

  if (!unit || unit.team !== "player" || !unit.isAlive) {
    return state;
  }

  if (state.phase !== "player") {
    return { ...state, message: "Wait for the enemy turn to finish." };
  }

  if (unit.moved && unit.acted) {
    return { ...state, message: `${unit.name} is already spent this round.` };
  }

  return {
    ...state,
    selectedUnitId: unitId,
    mode: unit.moved ? "attack" : "move",
    message: `${unit.name} selected.`,
  };
}

export function moveSelectedUnit(state: GameState, position: Position): GameState {
  if (state.phase !== "player" || !state.selectedUnitId) {
    return state;
  }

  const unit = getUnitById(state, state.selectedUnitId);
  if (!unit || !unit.isAlive || unit.moved) {
    return state;
  }

  const validTarget = getMoveTargets(state, unit.id).some((target) =>
    samePosition(target, position)
  );

  if (!validTarget) {
    return { ...state, message: "That tile is out of reach." };
  }

  const nextState = updateUnit(state, unit.id, (current) => ({
    ...current,
    moved: true,
    position: { ...position },
  }));

  return addLog(
    {
      ...nextState,
      selectedUnitId: unit.acted ? null : unit.id,
      mode: unit.acted ? "move" : "attack",
      message: `${unit.name} moved.`,
    },
    "player",
    `${unit.name} moved to ${String.fromCharCode(65 + position.y)}${position.x + 1}.`
  );
}

export function attackUnit(
  state: GameState,
  attackerId: string,
  targetId: string,
  rng: () => number = Math.random
): GameState {
  const attacker = getUnitById(state, attackerId);
  const target = getUnitById(state, targetId);

  if (!attacker || !target || !attacker.isAlive || !target.isAlive) {
    return state;
  }

  if (attacker.team !== state.phase || attacker.acted) {
    return state;
  }

  const preview = getAttackPreview(state, attackerId, targetId);
  if (!preview.canAttack) {
    return { ...state, message: preview.reason ?? "No shot available." };
  }

  const hitRoll = rng() * 100;
  const hit = hitRoll <= preview.hitChance;
  let nextState = updateUnit(state, attacker.id, (current) => ({
    ...current,
    acted: true,
  }));

  if (hit) {
    nextState = updateUnit(nextState, target.id, (current) => {
      const hp = Math.max(current.hp - attacker.damage, 0);
      return {
        ...current,
        hp,
        isAlive: hp > 0,
      };
    });
  }

  const winner = getWinner(nextState);
  const message = hit
    ? `${attacker.name} hit ${target.name}.`
    : `${attacker.name} missed ${target.name}.`;

  nextState = addLog(
    {
      ...nextState,
      winner,
      selectedUnitId: attacker.moved ? null : attacker.id,
      mode: attacker.moved ? "move" : "move",
      message: winner
        ? winner === "player"
          ? "Player squad wins."
          : "Enemy squad wins."
        : message,
    },
    attacker.team,
    hit
      ? `${attacker.name} hit ${target.name} for ${attacker.damage} damage.`
      : `${attacker.name} missed ${target.name}.`
  );

  if (winner) {
    return addLog(nextState, "system", `${winner === "player" ? "Player" : "Enemy"} team wins.`);
  }

  return nextState;
}

function resetTeam(state: GameState, team: Team): GameState {
  return {
    ...state,
    units: state.units.map((unit) =>
      unit.team === team && unit.isAlive
        ? { ...unit, moved: false, acted: false }
        : unit
    ),
  };
}

function getWinner(state: GameState): Team | null {
  const playersAlive = state.units.some(
    (unit) => unit.team === "player" && unit.isAlive
  );
  const enemiesAlive = state.units.some(
    (unit) => unit.team === "enemy" && unit.isAlive
  );

  if (!playersAlive) {
    return "enemy";
  }

  if (!enemiesAlive) {
    return "player";
  }

  return null;
}

function getEnemyTargets(state: GameState, enemyId: string): Unit[] {
  return state.units
    .filter((unit) => unit.team === "player" && unit.isAlive)
    .filter((unit) => getAttackPreview(state, enemyId, unit.id).canAttack)
    .sort((left, right) => {
      const leftPreview = getAttackPreview(state, enemyId, left.id);
      const rightPreview = getAttackPreview(state, enemyId, right.id);

      return rightPreview.hitChance - leftPreview.hitChance || left.hp - right.hp;
    });
}

function chooseEnemyMove(state: GameState, enemy: Unit): Position | null {
  const moves = getMoveTargets(state, enemy.id);
  const targets = state.units.filter((unit) => unit.team === "player" && unit.isAlive);

  if (moves.length === 0 || targets.length === 0) {
    return null;
  }

  return moves.sort((left, right) => {
    const leftDistance = Math.min(
      ...targets.map((target) => getDistance(left, target.position))
    );
    const rightDistance = Math.min(
      ...targets.map((target) => getDistance(right, target.position))
    );
    const leftCover = getTerrain(left) === "cover" ? 1 : 0;
    const rightCover = getTerrain(right) === "cover" ? 1 : 0;

    return leftDistance - rightDistance || rightCover - leftCover;
  })[0];
}

function runEnemyTurn(state: GameState): GameState {
  let nextState = addLog(
    {
      ...resetTeam(state, "enemy"),
      phase: "enemy",
      selectedUnitId: null,
      mode: "move",
      message: "Enemy turn.",
    },
    "system",
    "Enemy phase."
  );

  const enemyIds = nextState.units
    .filter((unit) => unit.team === "enemy" && unit.isAlive)
    .map((unit) => unit.id);

  for (const enemyId of enemyIds) {
    const enemy = getUnitById(nextState, enemyId);

    if (!enemy || !enemy.isAlive) {
      continue;
    }

    const immediateTargets = getEnemyTargets(nextState, enemy.id);
    if (immediateTargets.length > 0) {
      nextState = attackUnit(nextState, enemy.id, immediateTargets[0].id);
      if (nextState.winner) {
        return nextState;
      }
      continue;
    }

    const move = chooseEnemyMove(nextState, enemy);
    if (move) {
      nextState = updateUnit(nextState, enemy.id, (current) => ({
        ...current,
        moved: true,
        position: { ...move },
      }));
      nextState = addLog(
        { ...nextState, message: `${enemy.name} advances.` },
        "enemy",
        `${enemy.name} moved to ${String.fromCharCode(65 + move.y)}${move.x + 1}.`
      );
    }

    const movedTargets = getEnemyTargets(nextState, enemy.id);
    if (movedTargets.length > 0) {
      nextState = attackUnit(nextState, enemy.id, movedTargets[0].id);
      if (nextState.winner) {
        return nextState;
      }
    }
  }

  nextState = resetTeam(nextState, "player");

  return addLog(
    {
      ...nextState,
      phase: "player",
      round: nextState.round + 1,
      mode: "move",
      selectedUnitId: null,
      message: "Player turn.",
    },
    "system",
    `Round ${nextState.round + 1}. Player phase.`
  );
}

export function endPlayerTurn(state: GameState): GameState {
  if (state.phase !== "player" || state.winner) {
    return state;
  }

  return runEnemyTurn(state);
}
