import { TEX } from '@/core/textures';
import { Player } from '@/entities/Player';
import type { GameScene } from '@/scenes/GameScene';

export interface PlayerSpec {
  texture: string;
  body: {
    width: number;
    height: number;
    offsetX: number;
    offsetY: number;
  };
  runFrameRate: number;
  anims: {
    idle: number[];
    run: number[];
    jump: number[];
    fall: number[];
    hurt: number[];
  };
}

export const PLAYER_SPEC: PlayerSpec = {
  texture: TEX.hero,
  body: {
    width: 16,
    height: 24,
    offsetX: 8,
    offsetY: 5,
  },
  runFrameRate: 10,
  anims: {
    idle: [0],
    run: [1, 2, 3, 4],
    jump: [5],
    fall: [6],
    hurt: [7],
  },
};

export function createPlayer(scene: GameScene, x: number, y: number): Player {
  return new Player(scene, x, y, PLAYER_SPEC);
}