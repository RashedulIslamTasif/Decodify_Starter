import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

export class LockedDoor extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.StaticBody;

  private opened = false;
  private warnAt = 0;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y - 16, TEX.lockedDoor);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.setDepth(DEPTH.platforms);
    this.body.setSize(28, 64);
    scene.groups.lockedDoors.add(this);
  }

  canWarn(time: number): boolean {
    if (this.opened || time < this.warnAt) return false;
    this.warnAt = time + 1400;
    return true;
  }

  unlock(): boolean {
    if (this.opened) return false;
    this.opened = true;
    this.body.enable = false;
    this.scene.tweens.add({
      targets: this,
      scaleY: 0.05,
      alpha: 0,
      duration: 220,
      onComplete: () => this.destroy(),
    });
    return true;
  }
}