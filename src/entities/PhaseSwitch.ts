import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

export class PhaseSwitch extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.StaticBody;

  private cooldownUntil = 0;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, TEX.phaseSwitch);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.setDepth(DEPTH.items);
    this.body.setSize(26, 26);
    scene.groups.switches.add(this);
  }

  canTrigger(time: number): boolean {
    if (time < this.cooldownUntil) return false;
    this.cooldownUntil = time + 450;
    this.scene.tweens.add({
      targets: this,
      scaleY: 0.7,
      duration: 90,
      yoyo: true,
    });
    return true;
  }
}