import Phaser from 'phaser';
import { sound } from '@/audio/SoundEngine';
import { DEPTH, GAME } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

export class CrusherBlock extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;

  private homeY: number;
  private maxY: number;
  private phaseState: 'idle' | 'arming' | 'falling' | 'paused' | 'rising' = 'idle';
  private phaseTimer = 0;

  constructor(scene: GameScene, x: number, y: number, dropTiles = 3) {
    super(scene, x, y, TEX.crusher);
    this.homeY = y;
    this.maxY = y + Math.max(2, dropTiles) * GAME.TILE_SIZE;

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(DEPTH.hazards);
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.body.setSize(40, 40);
    scene.groups.dynamicHazards.add(this);
  }

  override preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);
    const gs = this.scene as GameScene;
    const player = gs.player;
    if (!player || player.dead) return;

    if (this.phaseState === 'idle') {
      const nearX = Math.abs(player.x - this.x) < 56;
      const below = player.y > this.y && player.y - this.y < 240;
      if (nearX && below) {
        this.phaseState = 'arming';
        this.phaseTimer = 260;
        this.setTint(0xff6b6b);
      }
    } else if (this.phaseState === 'arming') {
      this.phaseTimer -= delta;
      this.x += (Math.floor(time / 40) % 2 === 0 ? 1 : -1) * 0.8;
      if (this.phaseTimer <= 0) {
        this.phaseState = 'falling';
        this.body.setVelocityY(620);
      }
    } else if (this.phaseState === 'falling') {
      const hitFloor = gs.level?.isSolidAt(this.x, this.body.bottom + 2) ?? false;
      if (hitFloor || this.y >= this.maxY) {
        this.body.setVelocityY(0);
        this.y = Math.min(this.y, this.maxY);
        this.phaseState = 'paused';
        this.phaseTimer = 550;
        this.clearTint();
        sound.playLand();
        gs.cameras.main.shake(80, 0.004);
      }
    } else if (this.phaseState === 'paused') {
      this.phaseTimer -= delta;
      if (this.phaseTimer <= 0) {
        this.phaseState = 'rising';
        this.body.setVelocityY(-130);
      }
    } else if (this.phaseState === 'rising') {
      if (this.y <= this.homeY) {
        this.y = this.homeY;
        this.body.setVelocityY(0);
        this.phaseState = 'idle';
      }
    }
  }
}