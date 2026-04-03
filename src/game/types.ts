export type Team = "player" | "enemy";
export type ActionMode = "move" | "attack";
export type Terrain = "floor" | "cover" | "wall";

export interface Position {
  x: number;
  y: number;
}

export interface Unit {
  id: string;
  name: string;
  team: Team;
  hp: number;
  maxHp: number;
  moveRange: number;
  attackRange: number;
  damage: number;
  accuracy: number;
  position: Position;
  moved: boolean;
  acted: boolean;
  isAlive: boolean;
}

export interface LogEntry {
  id: string;
  team: Team | "system";
  text: string;
}

export interface GameState {
  round: number;
  phase: Team;
  mode: ActionMode;
  selectedUnitId: string | null;
  winner: Team | null;
  message: string;
  units: Unit[];
  log: LogEntry[];
}

export interface AttackPreview {
  canAttack: boolean;
  hitChance: number;
  reason?: string;
}
