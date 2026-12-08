import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

export interface SawOptions {
  dx?: number;
  dy?: number;
  speed?: number;
}

export class SawBlade extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;

  private startX: number;
  private startY: number;
  private rangeX: number;
  private rangeY: number;
  private speed: number;
  private elapsed = 0;

  constructor(scene: GameScene, x: number, y: number, options: SawOptions = {}) {
    super(scene, x, y, TEX.saw);
    this.startX = x;
    this.startY = y;
    this.rangeX = (options.dx ?? 4) * GAME.TILE_SIZE;
    this.rangeY = (options.dy ?? 0) * GAME.TILE_SIZE;
    this.speed = options.speed ?? 100;

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(DEPTH.hazards);
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.body.setCircle(11, 5, 5);
    scene.groups.dynamicHazards.add(this);
  }

  override preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);
    this.angle += delta * 0.48;

    const dist = Math.hypot(this.rangeX, this.rangeY);
    if (dist < 1) return;

    this.elapsed += (delta / 1000) * (this.speed / dist);
    const t = 0.5 - 0.5 * Math.cos(this.elapsed * Math.PI);
    this.setPosition(this.startX + this.rangeX * t, this.startY + this.rangeY * t);
    this.body.setVelocity(0, 0);
  }
}