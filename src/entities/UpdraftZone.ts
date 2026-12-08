import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

export class UpdraftZone extends Phaser.GameObjects.Rectangle {
  declare body: Phaser.Physics.Arcade.Body;

  private vent: Phaser.GameObjects.Image;
  private nextParticleAt = 0;
  private bottomY: number;

  constructor(scene: GameScene, x: number, y: number, heightTiles = 6) {
    const heightPx = Math.max(2, heightTiles) * GAME.TILE_SIZE;
    const bottomY = y + GAME.TILE_SIZE / 2;
    const centerY = bottomY - heightPx / 2;

    super(scene, x, centerY, 38, heightPx, 0x3bf0e4, 0.14);
    this.bottomY = bottomY;

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(DEPTH.items - 1);
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    scene.groups.updrafts.add(this);

    this.vent = scene.add.image(x, bottomY - 8, TEX.updraftVent).setDepth(DEPTH.items);

    const onUpdate = (time: number) => this.spawnWind(time);
    scene.events.on('update', onUpdate);
    this.once('destroy', () => {
      scene.events.off('update', onUpdate);
      this.vent.destroy();
    });
  }

  private spawnWind(time: number): void {
    if (time < this.nextParticleAt || !this.scene) return;
    this.nextParticleAt = time + 140;

    const p = this.scene.add
      .image(this.x + Phaser.Math.Between(-12, 12), this.bottomY - 12, TEX.particle)
      .setTint(0x7ef2d0)
      .setAlpha(0.7)
      .setScale(0.75)
      .setDepth(DEPTH.effects);

    this.scene.tweens.add({
      targets: p,
      y: this.bottomY - this.height,
      alpha: 0,
      duration: 650,
      onComplete: () => p.destroy(),
    });
  }
}