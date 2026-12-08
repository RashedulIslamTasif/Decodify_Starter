import Phaser from 'phaser';
import { seededRandom } from '@/utils/math';

export const TEX = {
  hero: 'hero',
  walker: 'walker',
  drone: 'drone',
  hopper: 'hopper',
  npc: 'npc',
  coin: 'coin',
  goal: 'goal',
  spring: 'spring',
  spike: 'spike',
  platform: 'platform',
  particle: 'particle',
  tileGrass: 'tile-grass',
  tileDirt: 'tile-dirt',
  tileOneway: 'tile-oneway',
  dashCrystal: 'dash-crystal',
  phaseSwitch: 'phase-switch',
  phaseBlockA: 'phase-block-a',
  phaseBlockB: 'phase-block-b',
  checkpoint: 'checkpoint',
  saw: 'saw',
  crumble: 'crumble',
  laserCap: 'laser-cap',
  updraftVent: 'updraft-vent',
  shield: 'shield',
  portal: 'portal',
  keyCard: 'key-card',
  lockedDoor: 'locked-door',
  boostPad: 'boost-pad',
  crusher: 'crusher',
} as const;

export const HERO_FRAME_SIZE = 32;
export const HERO_FRAME_COUNT = 8;

type Ctx = CanvasRenderingContext2D;

function makeCanvas(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  draw: (ctx: Ctx) => void,
): void {
  if (scene.textures.exists(key)) return;
  const texture = scene.textures.createCanvas(key, width, height);
  if (!texture) return;
  const ctx = texture.getContext();
  ctx.imageSmoothingEnabled = false;
  draw(ctx);
  texture.refresh();
}

function rounded(ctx: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function circle(ctx: Ctx, x: number, y: number, r: number): void {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.closePath();
}

function drawDirt(ctx: Ctx): void {
  ctx.fillStyle = '#6c472a';
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
  ctx.fillRect(0, 20, 32, 12);
  const rand = seededRandom(7);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
  for (let i = 0; i < 10; i++) {
    ctx.fillRect(Math.floor(rand() * 27), 8 + Math.floor(rand() * 20), 4, 2);
  }
  ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(Math.floor(rand() * 27), 4 + Math.floor(rand() * 18), 2, 2);
  }
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, 31, 31);
}

function drawGrassTop(ctx: Ctx): void {
  drawDirt(ctx);
  ctx.fillStyle = '#47a852';
  ctx.fillRect(0, 0, 32, 9);
  ctx.fillStyle = '#75df7b';
  ctx.fillRect(0, 0, 32, 4);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
  ctx.fillRect(0, 9, 32, 2);
  ctx.fillStyle = '#47a852';
  for (let i = 0; i < 4; i++) {
    const x = 3 + i * 8;
    ctx.fillRect(x, 9, 3, 3);
    ctx.fillRect(x + 1, 12, 1, 2);
  }
}

function drawOneway(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = '#c98a4b';
  ctx.fillRect(0, 6, 32, 8);
  ctx.fillStyle = '#f2bd74';
  ctx.fillRect(0, 6, 32, 3);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.fillRect(0, 12, 32, 2);
  ctx.fillRect(6, 14, 3, 4);
  ctx.fillRect(23, 14, 3, 4);
}

function drawSpike(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = '#2d3340';
  ctx.fillRect(2, 26, 28, 5);
  ctx.fillStyle = '#e2e8f0';
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    const x = 2 + i * 7;
    ctx.beginPath();
    ctx.moveTo(x, 26);
    ctx.lineTo(x + 3.5, 11);
    ctx.lineTo(x + 7, 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#ff6b6b';
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(5 + i * 7, 13, 1, 4);
  }
}

function drawSpring(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = '#3b4252';
  ctx.fillRect(3, 27, 26, 5);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(9, 26);
  ctx.lineTo(23, 23);
  ctx.lineTo(9, 20);
  ctx.lineTo(23, 17);
  ctx.stroke();
  ctx.fillStyle = '#ef476f';
  rounded(ctx, 4, 11, 24, 7, 3);
  ctx.fill();
  ctx.fillStyle = '#ff8fab';
  ctx.fillRect(6, 11, 20, 3);
}

function drawPlatform(ctx: Ctx): void {
  ctx.clearRect(0, 0, 96, 24);
  ctx.fillStyle = '#36455c';
  rounded(ctx, 0, 2, 96, 18, 5);
  ctx.fill();
  ctx.fillStyle = '#53c7f0';
  ctx.fillRect(3, 3, 90, 4);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.fillRect(2, 17, 92, 3);
  ctx.fillStyle = '#9be8ff';
  [12, 48, 84].forEach((x) => {
    circle(ctx, x, 12, 2);
    ctx.fill();
  });
}

function drawCoin(ctx: Ctx): void {
  ctx.clearRect(0, 0, 24, 24);
  circle(ctx, 12, 12, 10);
  ctx.fillStyle = '#d97706';
  ctx.fill();
  circle(ctx, 12, 12, 8);
  ctx.fillStyle = '#ffd166';
  ctx.fill();
  circle(ctx, 12, 12, 5);
  ctx.fillStyle = '#f59e0b';
  ctx.fill();
  ctx.strokeStyle = '#fffbeb';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(9, 8, 3, Math.PI * 0.9, Math.PI * 1.7);
  ctx.stroke();
  ctx.fillStyle = '#b45309';
  ctx.fillRect(11, 7, 2, 10);
}

function drawGoal(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 96);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(13, 6, 6, 90);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(13, 6, 2, 90);
  circle(ctx, 16, 6, 5);
  ctx.fillStyle = '#3bf0e4';
  ctx.fill();
  ctx.fillStyle = '#10b981';
  ctx.beginPath();
  ctx.moveTo(19, 10);
  ctx.lineTo(31, 18);
  ctx.lineTo(19, 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6ee7b7';
  ctx.beginPath();
  ctx.moveTo(19, 10);
  ctx.lineTo(27, 15);
  ctx.lineTo(19, 18);
  ctx.closePath();
  ctx.fill();
}

function drawNpc(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  ctx.strokeStyle = '#9fb4cc';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(16, 7);
  ctx.lineTo(16, 3);
  ctx.stroke();
  circle(ctx, 16, 3, 2.2);
  ctx.fillStyle = '#3bf0e4';
  ctx.fill();
  ctx.fillStyle = '#5aa9f2';
  rounded(ctx, 7, 7, 18, 20, 7);
  ctx.fill();
  ctx.fillStyle = '#8ac6ff';
  rounded(ctx, 9, 8, 14, 8, 5);
  ctx.fill();
  ctx.fillStyle = '#122030';
  rounded(ctx, 9, 14, 14, 7, 3);
  ctx.fill();
  ctx.fillStyle = '#7ef2d0';
  circle(ctx, 13, 17, 1.6);
  ctx.fill();
  circle(ctx, 19, 17, 1.6);
  ctx.fill();
  ctx.fillStyle = '#2f5f8f';
  rounded(ctx, 8, 26, 6, 4, 2);
  ctx.fill();
  rounded(ctx, 18, 26, 6, 4, 2);
  ctx.fill();
}

function drawWalker(ctx: Ctx): void {
  ctx.clearRect(0, 0, 64, 32);
  const frame = (ox: number, squash: number, footShift: number) => {
    const h = 18 + squash;
    const top = 30 - h;
    ctx.fillStyle = '#8f5cf7';
    rounded(ctx, ox + 6, top, 20, h, 8);
    ctx.fill();
    ctx.fillStyle = '#b58bff';
    rounded(ctx, ox + 8, top + 2, 16, 7, 5);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    circle(ctx, ox + 12, top + 8, 3);
    ctx.fill();
    circle(ctx, ox + 20, top + 8, 3);
    ctx.fill();
    ctx.fillStyle = '#241a12';
    circle(ctx, ox + 12.8, top + 8.4, 1.4);
    ctx.fill();
    circle(ctx, ox + 20.8, top + 8.4, 1.4);
    ctx.fill();
    ctx.fillStyle = '#4a2f99';
    rounded(ctx, ox + 7 + footShift, 27, 7, 4, 2);
    ctx.fill();
    rounded(ctx, ox + 18 - footShift, 27, 7, 4, 2);
    ctx.fill();
  };
  frame(0, 0, 1);
  frame(32, 2, -1);
}

function drawHopper(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = '#ea580c';
  rounded(ctx, 6, 10, 20, 16, 7);
  ctx.fill();
  ctx.fillStyle = '#fb923c';
  rounded(ctx, 8, 11, 16, 6, 4);
  ctx.fill();
  ctx.fillStyle = '#fef08a';
  circle(ctx, 12, 16, 2.5);
  ctx.fill();
  circle(ctx, 20, 16, 2.5);
  ctx.fill();
  ctx.fillStyle = '#7c2d12';
  ctx.fillRect(7, 25, 6, 5);
  ctx.fillRect(19, 25, 6, 5);
}

function drawDrone(ctx: Ctx): void {
  ctx.clearRect(0, 0, 64, 32);
  const frame = (ox: number, wingOffset: number) => {
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(ox + 4, 7 + wingOffset, 24, 3);
    ctx.fillStyle = '#dc2626';
    rounded(ctx, ox + 6, 10, 20, 14, 6);
    ctx.fill();
    ctx.fillStyle = '#f87171';
    rounded(ctx, ox + 8, 11, 16, 5, 4);
    ctx.fill();
    ctx.fillStyle = '#111827';
    rounded(ctx, ox + 9, 15, 14, 6, 3);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    circle(ctx, ox + 16, 18, 2.5);
    ctx.fill();
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(ox + 10, 24, 3, 3);
    ctx.fillRect(ox + 19, 24, 3, 3);
  };
  frame(0, 0);
  frame(32, -2);
}

function drawDashCrystal(ctx: Ctx): void {
  ctx.clearRect(0, 0, 28, 28);
  ctx.fillStyle = 'rgba(59, 240, 228, 0.25)';
  circle(ctx, 14, 14, 12);
  ctx.fill();
  ctx.fillStyle = '#0ea5e9';
  ctx.beginPath();
  ctx.moveTo(14, 2);
  ctx.lineTo(24, 14);
  ctx.lineTo(14, 26);
  ctx.lineTo(4, 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3bf0e4';
  ctx.beginPath();
  ctx.moveTo(14, 5);
  ctx.lineTo(21, 14);
  ctx.lineTo(14, 23);
  ctx.lineTo(7, 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(14, 7);
  ctx.lineTo(17, 12);
  ctx.lineTo(14, 15);
  ctx.lineTo(11, 12);
  ctx.closePath();
  ctx.fill();
}

function drawPhaseBlock(ctx: Ctx, fill: string, rim: string): void {
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = fill;
  rounded(ctx, 1, 1, 30, 30, 5);
  ctx.fill();
  ctx.strokeStyle = rim;
  ctx.lineWidth = 2;
  rounded(ctx, 2, 2, 28, 28, 4);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fillRect(6, 6, 20, 4);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.strokeRect(7, 7, 18, 18);
}

function drawPhaseSwitch(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = '#334155';
  rounded(ctx, 4, 24, 24, 7, 2);
  ctx.fill();
  ctx.fillStyle = '#3bf0e4';
  circle(ctx, 16, 14, 9);
  ctx.fill();
  ctx.fillStyle = '#f472b6';
  ctx.beginPath();
  ctx.arc(16, 14, 9, -Math.PI / 2, Math.PI / 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  circle(ctx, 16, 14, 9);
  ctx.stroke();
}

function drawCheckpoint(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 48);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(14, 8, 4, 40);
  ctx.fillStyle = '#38bdf8';
  rounded(ctx, 10, 4, 12, 8, 3);
  ctx.fill();
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(18, 12);
  ctx.lineTo(30, 18);
  ctx.lineTo(18, 24);
  ctx.closePath();
  ctx.fill();
}

function drawSaw(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = '#cbd5e1';
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const x1 = 16 + Math.cos(angle) * 15;
    const y1 = 16 + Math.sin(angle) * 15;
    const x2 = 16 + Math.cos(angle + 0.35) * 9;
    const y2 = 16 + Math.sin(angle + 0.35) * 9;
    const x3 = 16 + Math.cos(angle - 0.35) * 9;
    const y3 = 16 + Math.sin(angle - 0.35) * 9;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.closePath();
    ctx.fill();
  }
  circle(ctx, 16, 16, 9);
  ctx.fillStyle = '#475569';
  ctx.fill();
  circle(ctx, 16, 16, 4);
  ctx.fillStyle = '#ef4444';
  ctx.fill();
}

function drawCrumble(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = '#b45309';
  rounded(ctx, 1, 2, 30, 26, 4);
  ctx.fill();
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(2, 3, 28, 6);
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(8, 4);
  ctx.lineTo(14, 15);
  ctx.lineTo(10, 26);
  ctx.moveTo(22, 6);
  ctx.lineTo(18, 17);
  ctx.lineTo(24, 25);
  ctx.stroke();
}

function drawLaserCap(ctx: Ctx): void {
  ctx.clearRect(0, 0, 24, 12);
  ctx.fillStyle = '#334155';
  rounded(ctx, 2, 0, 20, 10, 3);
  ctx.fill();
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(6, 7, 12, 4);
}

function drawUpdraftVent(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 16);
  ctx.fillStyle = '#1e293b';
  rounded(ctx, 2, 4, 28, 12, 3);
  ctx.fill();
  ctx.fillStyle = '#3bf0e4';
  ctx.fillRect(5, 2, 22, 4);
}

function drawShield(ctx: Ctx): void {
  ctx.clearRect(0, 0, 28, 28);
  circle(ctx, 14, 14, 11);
  ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.fill();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.moveTo(14, 6);
  ctx.lineTo(20, 10);
  ctx.lineTo(18, 19);
  ctx.lineTo(14, 22);
  ctx.lineTo(10, 19);
  ctx.lineTo(8, 10);
  ctx.closePath();
  ctx.fill();
}

function drawPortal(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  circle(ctx, 16, 16, 13);
  ctx.fillStyle = 'rgba(168, 85, 247, 0.35)';
  ctx.fill();
  ctx.strokeStyle = '#c084fc';
  ctx.lineWidth = 3;
  ctx.stroke();
  circle(ctx, 16, 16, 7);
  ctx.fillStyle = '#e879f9';
  ctx.fill();
  circle(ctx, 16, 16, 3);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
}

function drawKeyCard(ctx: Ctx): void {
  ctx.clearRect(0, 0, 24, 24);
  circle(ctx, 8, 12, 5);
  ctx.fillStyle = '#facc15';
  ctx.fill();
  circle(ctx, 8, 12, 2);
  ctx.fillStyle = '#713f12';
  ctx.fill();
  ctx.fillStyle = '#facc15';
  ctx.fillRect(12, 10, 10, 4);
  ctx.fillRect(17, 14, 2, 3);
  ctx.fillRect(20, 14, 2, 4);
}

function drawLockedDoor(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 64);
  ctx.fillStyle = '#334155';
  rounded(ctx, 2, 0, 28, 64, 4);
  ctx.fill();
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 2;
  ctx.strokeRect(4, 2, 24, 60);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(8, 8, 16, 48);
  circle(ctx, 16, 30, 5);
  ctx.fillStyle = '#facc15';
  ctx.fill();
  ctx.fillRect(14, 33, 4, 8);
}

function drawBoostPad(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 16);
  ctx.fillStyle = '#0f172a';
  rounded(ctx, 1, 6, 30, 10, 3);
  ctx.fill();
  ctx.strokeStyle = '#3bf0e4';
  ctx.lineWidth = 2.5;
  [6, 14, 22].forEach((x) => {
    ctx.beginPath();
    ctx.moveTo(x, 8);
    ctx.lineTo(x + 4, 11);
    ctx.lineTo(x, 14);
    ctx.stroke();
  });
}

function drawCrusher(ctx: Ctx): void {
  ctx.clearRect(0, 0, 44, 44);
  ctx.fillStyle = '#334155';
  rounded(ctx, 2, 2, 40, 36, 5);
  ctx.fill();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2;
  rounded(ctx, 3, 3, 38, 34, 4);
  ctx.stroke();
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(8, 14, 28, 10);
  ctx.fillStyle = '#f97316';
  ctx.fillRect(11, 17, 8, 4);
  ctx.fillRect(25, 17, 8, 4);
  ctx.fillStyle = '#e2e8f0';
  [6, 16, 26, 34].forEach((x) => {
    ctx.beginPath();
    ctx.moveTo(x, 38);
    ctx.lineTo(x + 3, 44);
    ctx.lineTo(x + 6, 38);
    ctx.closePath();
    ctx.fill();
  });
}

function drawHero(ctx: Ctx): void {
  const ink = '#1e1b2e';
  const body = '#f7a83c';
  const bodyDark = '#d9842a';
  const scarf = '#ef476f';
  const shoe = '#2c2f3a';

  const drawFrame = (index: number) => {
    const ox = index * HERO_FRAME_SIZE;
    ctx.save();
    ctx.clearRect(ox, 0, 32, 32);

    const isRun = index >= 1 && index <= 4;
    const phase = isRun ? index - 1 : 0;
    const bob = isRun && phase % 2 === 1 ? 1 : 0;
    const hurt = index === 7;

    let footA = 26;
    let footB = 26;
    let offA = -6;
    let offB = 2;

    if (isRun) {
      const swing = [0, 2, 0, -2][phase] ?? 0;
      const lift = [0, 1, 0, 1][phase] ?? 0;
      offA = -6 + swing;
      offB = 2 - swing;
      footA = 26 - lift;
      footB = 26 - (1 - lift);
    } else if (index === 5) {
      footA = 24;
      footB = 24;
      offA = -5;
      offB = 1;
    } else if (index === 6) {
      offA = -8;
      offB = 4;
    } else if (hurt) {
      footA = 25;
      footB = 25;
      offA = -8;
      offB = 4;
    }

    ctx.fillStyle = shoe;
    rounded(ctx, ox + 16 + offA, footA, 6, 4, 2);
    ctx.fill();
    rounded(ctx, ox + 16 + offB, footB, 6, 4, 2);
    ctx.fill();

    ctx.fillStyle = body;
    rounded(ctx, ox + 8, 7 + bob, 16, 20, 7);
    ctx.fill();
    ctx.fillStyle = bodyDark;
    rounded(ctx, ox + 8, 21 + bob, 16, 6, 5);
    ctx.fill();

    ctx.fillStyle = scarf;
    rounded(ctx, ox + 8, 16 + bob, 16, 4, 2);
    ctx.fill();
    ctx.fillRect(ox + 21, 18 + bob, 5, 3);

    ctx.fillStyle = '#ffffff';
    circle(ctx, ox + 13, 12.5 + bob, 2.9);
    ctx.fill();
    circle(ctx, ox + 20, 12.5 + bob, 2.9);
    ctx.fill();

    if (hurt) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.4;
      [13, 20].forEach((x) => {
        ctx.beginPath();
        ctx.moveTo(ox + x - 1.6, 11 + bob);
        ctx.lineTo(ox + x + 1.6, 14.2 + bob);
        ctx.moveTo(ox + x + 1.6, 11 + bob);
        ctx.lineTo(ox + x - 1.6, 14.2 + bob);
        ctx.stroke();
      });
    } else {
      ctx.fillStyle = ink;
      circle(ctx, ox + 14, 13.2 + bob, 1.3);
      ctx.fill();
      circle(ctx, ox + 21, 13.2 + bob, 1.3);
      ctx.fill();
    }

    ctx.fillStyle = body;
    if (index === 5) {
      rounded(ctx, ox + 5, 10 + bob, 4, 8, 2);
      ctx.fill();
    } else {
      rounded(ctx, ox + 5, 15 + bob, 4, 7, 2);
      ctx.fill();
      rounded(ctx, ox + 23, 15 + bob, 4, 7, 2);
      ctx.fill();
    }

    ctx.strokeStyle = 'rgba(36, 26, 18, 0.55)';
    ctx.lineWidth = 1;
    rounded(ctx, ox + 8, 7 + bob, 16, 20, 7);
    ctx.stroke();

    ctx.restore();
  };

  for (let i = 0; i < HERO_FRAME_COUNT; i++) drawFrame(i);
}

export function createGameTextures(scene: Phaser.Scene): void {
  makeCanvas(scene, TEX.tileDirt, 32, 32, drawDirt);
  makeCanvas(scene, TEX.tileGrass, 32, 32, drawGrassTop);
  makeCanvas(scene, TEX.tileOneway, 32, 32, drawOneway);
  makeCanvas(scene, TEX.spike, 32, 32, drawSpike);
  makeCanvas(scene, TEX.spring, 32, 32, drawSpring);
  makeCanvas(scene, TEX.platform, 96, 24, drawPlatform);
  makeCanvas(scene, TEX.coin, 24, 24, drawCoin);
  makeCanvas(scene, TEX.goal, 32, 96, drawGoal);
  makeCanvas(scene, TEX.npc, 32, 32, drawNpc);
  makeCanvas(scene, TEX.walker, 64, 32, drawWalker);
  makeCanvas(scene, TEX.hopper, 32, 32, drawHopper);
  makeCanvas(scene, TEX.drone, 64, 32, drawDrone);
  makeCanvas(scene, TEX.dashCrystal, 28, 28, drawDashCrystal);
  makeCanvas(scene, TEX.phaseSwitch, 32, 32, drawPhaseSwitch);
  makeCanvas(scene, TEX.phaseBlockA, 32, 32, (c) => drawPhaseBlock(c, '#0e7490', '#3bf0e4'));
  makeCanvas(scene, TEX.phaseBlockB, 32, 32, (c) => drawPhaseBlock(c, '#9d174d', '#f472b6'));
  makeCanvas(scene, TEX.checkpoint, 32, 48, drawCheckpoint);
  makeCanvas(scene, TEX.saw, 32, 32, drawSaw);
  makeCanvas(scene, TEX.crumble, 32, 32, drawCrumble);
  makeCanvas(scene, TEX.laserCap, 24, 12, drawLaserCap);
  makeCanvas(scene, TEX.updraftVent, 32, 16, drawUpdraftVent);
  makeCanvas(scene, TEX.shield, 28, 28, drawShield);
  makeCanvas(scene, TEX.portal, 32, 32, drawPortal);
  makeCanvas(scene, TEX.keyCard, 24, 24, drawKeyCard);
  makeCanvas(scene, TEX.lockedDoor, 32, 64, drawLockedDoor);
  makeCanvas(scene, TEX.boostPad, 32, 16, drawBoostPad);
  makeCanvas(scene, TEX.crusher, 44, 44, drawCrusher);
  makeCanvas(scene, TEX.particle, 8, 8, (ctx) => {
    circle(ctx, 4, 4, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  });

  makeCanvas(scene, TEX.hero, HERO_FRAME_SIZE * HERO_FRAME_COUNT, HERO_FRAME_SIZE, (ctx) => {
    drawHero(ctx);
  });
  addStripFrames(scene, TEX.hero, HERO_FRAME_COUNT, HERO_FRAME_SIZE);
  addStripFrames(scene, TEX.walker, 2, 32);
  addStripFrames(scene, TEX.drone, 2, 32);
}

function addStripFrames(scene: Phaser.Scene, key: string, count: number, size: number): void {
  const texture = scene.textures.get(key);
  if (texture.frameTotal > 1) return;
  for (let i = 0; i < count; i++) {
    texture.add(i, 0, i * size, 0, size, size);
  }
}