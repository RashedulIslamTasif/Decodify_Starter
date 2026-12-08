import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { TEX } from '@/core/textures';
import { tileCenter } from '@/utils/math';
import type { GameScene } from '@/scenes/GameScene';

export class WarpPortal extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.StaticBody;

  readonly destX: number;
  readonly destY: number;
  private cooldownUntil = 0;

  constructor(scene: GameScene, x: number, y: number, toTileX: number, toTileY: number) {
    super(scene, x, y, TEX.portal);
    const tileSize = scene.level?.tileSize ?? GAME.TILE_SIZE;
    this.destX = tileCenter(toTileX, tileSize);
    this.destY = tileCenter(toTileY, tileSize);

    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.setDepth(DEPTH.items);
    this.body.setSize(24, 30);
    scene.groups.portals.add(this);

    scene.tweens.add({
      targets: this,
      angle: 360,
      duration: 2400,
      repeat: -1,
    });
  }

  canWarp(time: number): boolean {
    if (time < this.cooldownUntil) return false;
    this.cooldownUntil = time + 1200;
    return true;
  }
}