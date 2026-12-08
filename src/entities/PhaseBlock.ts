import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

export type PhaseChannel = 'A' | 'B';

export class PhaseBlock extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.StaticBody;

  readonly channel: PhaseChannel;
  isActive = true;

  constructor(scene: GameScene, x: number, y: number, channel: PhaseChannel = 'A', widthTiles = 1) {
    const tex = channel === 'A' ? TEX.phaseBlockA : TEX.phaseBlockB;
    const widthPx = Math.max(1, widthTiles) * GAME.TILE_SIZE;
    const centerX = x + ((Math.max(1, widthTiles) - 1) * GAME.TILE_SIZE) / 2;

    super(scene, centerX, y, tex);
    this.channel = channel;

    scene.add.existing(this);
    this.setDisplaySize(widthPx, GAME.TILE_SIZE);
    scene.physics.add.existing(this, true);
    this.setDepth(DEPTH.platforms);
    this.body.setSize(widthPx, GAME.TILE_SIZE);
    this.body.updateFromGameObject();
    scene.groups.phaseBlocks.add(this);
  }

  setPhase(current: PhaseChannel): void {
    this.isActive = this.channel === current;
    this.setAlpha(this.isActive ? 1 : 0.22);
  }
}