import Phaser from 'phaser';
import { sound } from '@/audio/SoundEngine';
import { DEPTH, GAME } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

export class CrumblePlatform extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;

  private homeX: number;
  private homeY: number;
  private crumbleState: 'idle' | 'shaking' | 'gone' = 'idle';

  constructor(scene: GameScene, x: number, y: number, widthTiles = 2) {
    const widthPx = Math.max(1, widthTiles) * GAME.TILE_SIZE;
    const centerX = x + ((Math.max(1, widthTiles) - 1) * GAME.TILE_SIZE) / 2;

    super(scene, centerX, y, TEX.crumble);
    this.homeX = centerX;
    this.homeY = y;

    scene.add.existing(this);
    this.setDisplaySize(widthPx, GAME.TILE_SIZE);
    scene.physics.add.existing(this);
    this.setDepth(DEPTH.platforms);
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.body.setSize(widthPx / this.scaleX, GAME.TILE_SIZE / this.scaleY);
    scene.groups.crumblePlatforms.add(this);
  }

  trigger(): void {
    if (this.crumbleState !== 'idle') return;
    this.crumbleState = 'shaking';
    this.setTint(0xff9b71);

    this.scene.tweens.add({
      targets: this,
      x: this.homeX + 3,
      duration: 55,
      yoyo: true,
      repeat: 7,
    });

    this.scene.time.delayedCall(540, () => {
      if (!this.scene) return;
      this.crumbleState = 'gone';
      this.body.enable = false;
      this.setVisible(false);
      this.clearTint();
      sound.playLand();

      const emitter = this.scene.add.particles(this.homeX, this.homeY, TEX.particle, {
        speed: { min: 40, max: 140 },
        angle: { min: 180, max: 360 },
        lifespan: 380,
        gravityY: 500,
        scale: { start: 0.8, end: 0 },
        tint: 0xf59e0b,
        emitting: false,
      });
      emitter.setDepth(DEPTH.effects);
      emitter.explode(10);
      this.scene.time.delayedCall(500, () => emitter.destroy());

      this.scene.time.delayedCall(2400, () => {
        if (!this.scene) return;
        this.crumbleState = 'idle';
        this.setPosition(this.homeX, this.homeY);
        this.body.enable = true;
        this.setVisible(true);
        this.setAlpha(0);
        this.scene.tweens.add({ targets: this, alpha: 1, duration: 220 });
      });
    });
  }
}