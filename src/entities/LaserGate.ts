import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

export interface LaserOptions {
  heightTiles?: number;
  periodMs?: number;
  offsetMs?: number;
}

export class LaserGate extends Phaser.GameObjects.Rectangle {
  declare body: Phaser.Physics.Arcade.Body;

  private activeBeam = false;
  private periodMs: number;
  private offsetMs: number;
  private capTop: Phaser.GameObjects.Image;
  private capBottom: Phaser.GameObjects.Image;

  constructor(scene: GameScene, x: number, y: number, options: LaserOptions = {}) {
    const heightTiles = Math.max(1, options.heightTiles ?? 3);
    const heightPx = heightTiles * GAME.TILE_SIZE;
    const topY = y - GAME.TILE_SIZE / 2;

    super(scene, x, topY + heightPx / 2, 10, heightPx, 0xff2a55, 0.9);
    this.periodMs = Math.max(1200, options.periodMs ?? 2800);
    this.offsetMs = options.offsetMs ?? 0;

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(DEPTH.hazards);
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.body.setSize(8, Math.max(8, heightPx - 8));
    scene.groups.dynamicHazards.add(this);

    this.capTop = scene.add.image(x, topY + 5, TEX.laserCap).setDepth(DEPTH.hazards + 1);
    this.capBottom = scene.add
      .image(x, topY + heightPx - 5, TEX.laserCap)
      .setFlipY(true)
      .setDepth(DEPTH.hazards + 1);

    const onUpdate = (time: number) => this.updateCycle(time);
    scene.events.on('update', onUpdate);
    this.once('destroy', () => {
      scene.events.off('update', onUpdate);
      this.capTop.destroy();
      this.capBottom.destroy();
    });
  }

  isHazardActive(): boolean {
    return this.activeBeam;
  }

  private updateCycle(time: number): void {
    const phase = ((time + this.offsetMs) % this.periodMs) / this.periodMs;

    if (phase < 0.36) {
      // Safe off state
      this.activeBeam = false;
      this.setFillStyle(0x64748b, 0.15);
      this.setScale(0.35, 1);
    } else if (phase < 0.54) {
      // Warning telegraph
      this.activeBeam = false;
      const blink = Math.floor(time / 70) % 2 === 0;
      this.setFillStyle(0xfbbf24, blink ? 0.65 : 0.2);
      this.setScale(0.45, 1);
    } else {
      // Active deadly laser!
      this.activeBeam = true;
      this.setFillStyle(0xff2a55, 0.92);
      this.setScale(1 + 0.15 * Math.sin(time * 0.04), 1);
    }
  }
}