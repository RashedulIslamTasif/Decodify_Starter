import { TEX } from '@/core/textures';
import { Enemy } from '@/entities/Enemy';
import type { GameScene } from '@/scenes/GameScene';

export class Hopper extends Enemy {
  private dir = -1;
  private nextHopAt = 0;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, TEX.hopper, 0);
    this.body.setSize(22, 24);
    this.body.setOffset(5, 8);
    this.speed = 95;
    this.points = 140;
    scene.groups.enemies.add(this);
  }

  protected tick(time: number): void {
    if (this.body.blocked.left) this.dir = 1;
    if (this.body.blocked.right) this.dir = -1;

    if (this.body.blocked.down) {
      this.setVelocityX(0);
      if (time >= this.nextHopAt) {
        this.nextHopAt = time + 950;
        const level = (this.scene as GameScene).level;
        if (level) {
          const aheadX = this.x + this.dir * 36;
          const footY = this.body.bottom + 4;
          if (!level.isSolidAt(aheadX, footY)) this.dir *= -1;
        }
        this.setVelocity(this.dir * this.speed, -380);
      }
    } else {
      this.setVelocityX(this.dir * this.speed);
    }
    this.setFlipX(this.dir > 0);
  }
}