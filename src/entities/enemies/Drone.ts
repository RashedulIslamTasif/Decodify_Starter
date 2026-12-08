import { TEX } from '@/core/textures';
import { Enemy } from '@/entities/Enemy';
import type { GameScene } from '@/scenes/GameScene';

export interface DroneOptions {
  dx?: number;
  dy?: number;
  speed?: number;
}

export class Drone extends Enemy {
  private startX: number;
  private startY: number;
  private rangeX: number;
  private rangeY: number;
  private elapsed = 0;

  constructor(scene: GameScene, x: number, y: number, options: DroneOptions = {}) {
    super(scene, x, y, TEX.drone, 0);
    this.startX = x;
    this.startY = y;
    this.rangeX = (options.dx ?? 4) * 32;
    this.rangeY = (options.dy ?? 0) * 32;
    this.speed = options.speed ?? 90;
    this.points = 150;

    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.body.setSize(22, 20);
    this.body.setOffset(5, 8);

    if (!scene.anims.exists('drone-hover')) {
      scene.anims.create({
        key: 'drone-hover',
        frames: scene.anims.generateFrameNumbers(TEX.drone, { start: 0, end: 1 }),
        frameRate: 10,
        repeat: -1,
      });
    }
    this.play('drone-hover');
    scene.groups.enemies.add(this);
  }

  protected tick(_time: number, delta: number): void {
    const dist = Math.hypot(this.rangeX, this.rangeY) || 1;
    this.elapsed += (delta / 1000) * (this.speed / dist);
    const t = 0.5 - 0.5 * Math.cos(this.elapsed * Math.PI);

    const nextX = this.startX + this.rangeX * t;
    const nextY = this.startY + this.rangeY * t + Math.sin(this.elapsed * 6) * 4;
    this.setFlipX(nextX > this.x);
    this.setPosition(nextX, nextY);
    this.body.setVelocity(0, 0);
  }
}