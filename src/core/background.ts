import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import type { Theme } from '@/types';

export function createBackground(scene: Phaser.Scene, theme: Theme, widthPx: number): void {
  scene.cameras.main.setBackgroundColor(theme.sky);

  // Twinkling ambient stars / cyber particles on dark themes
  const stars = scene.add.graphics().setScrollFactor(0.05).setDepth(DEPTH.hills - 2);
  stars.fillStyle(theme.accent, 0.45);
  let starSeed = 11;
  for (let i = 0; i < 42; i++) {
    starSeed = (starSeed * 37 + 17) % 997;
    const sx = (starSeed / 997) * (GAME.WIDTH * 1.4);
    const sy = ((starSeed * 13) % 340) + 18;
    const r = (i % 3) + 1;
    stars.fillCircle(sx, sy, r);
  }

  // Sun / moon glow
  const sun = scene.add
    .graphics()
    .setScrollFactor(0)
    .setDepth(DEPTH.hills - 1);
  sun.fillStyle(theme.accent, 0.14);
  sun.fillCircle(GAME.WIDTH - 150, 110, 96);
  sun.fillStyle(0xffffff, 0.22);
  sun.fillCircle(GAME.WIDTH - 150, 110, 56);

  const farWidth = widthPx * 0.25 + GAME.WIDTH;
  const far = scene.add.graphics().setScrollFactor(0.25).setDepth(DEPTH.hills);
  far.fillStyle(theme.hillFar, 1);
  for (let x = -80; x < farWidth + 200; x += 180) {
    far.fillEllipse(x, GAME.HEIGHT - 6, 340, 230);
  }

  const nearWidth = widthPx * 0.45 + GAME.WIDTH;
  const near = scene.add
    .graphics()
    .setScrollFactor(0.45)
    .setDepth(DEPTH.hills + 1);
  near.fillStyle(theme.hillNear, 1);
  for (let x = 40; x < nearWidth + 200; x += 240) {
    near.fillEllipse(x, GAME.HEIGHT + 18, 420, 215);
  }

  const cloudWidth = widthPx * 0.1 + GAME.WIDTH;
  const clouds = scene.add.graphics().setScrollFactor(0.1).setDepth(DEPTH.clouds);
  clouds.fillStyle(theme.cloud, 0.72);
  let seed = 3;
  for (let x = 0; x < cloudWidth + 300; x += 260) {
    const y = 70 + ((seed = (seed * 7 + 5) % 11) / 11) * 110;
    clouds.fillEllipse(x, y, 150, 34);
    clouds.fillEllipse(x + 50, y - 12, 100, 30);
  }
}