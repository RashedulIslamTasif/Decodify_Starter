/**
 * Shared, framework-free types.
 */

export type TileKind = 'solid' | 'oneway' | 'spike' | 'spring';

export interface TilePoint {
  x: number;
  y: number;
}

export interface SpawnSpec {
  type: string;
  x: number;
  y: number;
  [key: string]: unknown;
}

export interface LevelDef {
  id: string;
  world: number;
  name: string;
  theme?: ThemeName;
  tileSize?: number;
  playerStart: TilePoint;
  legend: Record<string, TileKind>;
  map: string[];
  objects?: SpawnSpec[];
  hint?: string;
}

export type ThemeName = 'meadow' | 'cave' | 'dusk' | 'cyber' | 'volcano';

export interface Theme {
  sky: number;
  hillFar: number;
  hillNear: number;
  cloud: number;
  accent: number;
}

export interface GameEvents {
  'coins:changed': { coins: number };
  'lives:changed': { lives: number };
  'score:changed': { score: number };
  'level:started': {
    levelId: string;
    name: string;
    hint?: string;
    lives: number;
    coins: number;
    score: number;
  };
  'level:complete': { levelId: string; coins: number; score: number; lives: number };
  'game:over': { levelId: string; coins: number; score: number };
  toast: { text: string };
  'tuning:changed': { key: string; value: number };
  'dash:changed': { ready: boolean };
  'phase:changed': { phase: 'A' | 'B' };
  'audio:muted': { muted: boolean };
  'timer:updated': { ms: number };
  'checkpoint:reached': { x: number; y: number };
}

export interface RunResult {
  outcome: 'complete' | 'gameover';
  levelId: string;
  coins: number;
  score: number;
  lives: number;
  elapsedMs?: number;
}