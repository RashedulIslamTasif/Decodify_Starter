import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

export class DashCrystal extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.StaticBody;

  private activeCrystal = true;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, TEX.dashCrystal);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.setDepth(DEPTH.items);
    this.body.setSize(22, 22);
    scene.groups.crystals.add(this);

    scene.tweens.add({
      targets: this,
      y: y - 5,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  consume(): boolean {
    if (!this.activeCrystal) return false;
    this.activeCrystal = false;
    this.setAlpha(0.2);
    this.setScale(0.75);

    this.scene.time.delayedCall(2200, () => {
      if (!this.scene) return;
      this.activeCrystal = true;
      this.setAlpha(1);
      this.setScale(1);
    });
    return true;
  }
}