import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

export class BoostPad extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.StaticBody;

  readonly dir: number;
  private cooldownUntil = 0;

  constructor(scene: GameScene, x: number, y: number, dir = 1) {
    super(scene, x, y + 8, TEX.boostPad);
    this.dir = dir < 0 ? -1 : 1;
    this.setFlipX(this.dir < 0);

    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.setDepth(DEPTH.items);
    this.body.setSize(30, 14);
    scene.groups.boostPads.add(this);
  }

  canBoost(time: number): boolean {
    if (time < this.cooldownUntil) return false;
    this.cooldownUntil = time + 260;
    return true;
  }
}