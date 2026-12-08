import Phaser from 'phaser';
import { generateOrFallbackGlitchLevel } from '@/ai/AiDirector';
import { sound } from '@/audio/SoundEngine';
import { GAME, SCENES } from '@/config/game';
import { resolveTheme } from '@/config/theme';
import { createBackground } from '@/core/background';
import { WORLDS } from '@/levels/worlds';
import { gameState } from '@/systems/GameState';
import { save } from '@/systems/SaveManager';
import { Button } from '@/ui/Button';
import type { LevelDef } from '@/types';

interface Card {
  level: LevelDef;
  container: Phaser.GameObjects.Container;
  frame: Phaser.GameObjects.Rectangle;
  locked: boolean;
}

const COLS = 3;

export class LevelSelectScene extends Phaser.Scene {
  private cards: Card[] = [];
  private selected = 0;
  private aiBusy = false;
  private statusText!: Phaser.GameObjects.Text;
  private glitchSeed = 1;

  constructor() {
    super(SCENES.LEVEL_SELECT);
  }

  create(): void {
    this.cards = [];
    this.aiBusy = false;

    const theme = resolveTheme('cyber');
    createBackground(this, theme, GAME.WIDTH);

    this.add
      .text(GAME.WIDTH / 2, 42, 'Choose a Level', {
        fontFamily: GAME.FONT,
        fontSize: '38px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#0b1220',
        strokeThickness: 8,
      })
      .setOrigin(0.5);

    this.add
      .text(GAME.WIDTH / 2, 82, 'Beat a level to unlock the next — or press U to unlock all', {
        fontFamily: GAME.FONT,
        fontSize: '14px',
        color: '#cbd5e1',
      })
      .setOrigin(0.5);

    for (const world of WORLDS) {
      this.add
        .text(GAME.WIDTH / 2, 114, world.name, {
          fontFamily: GAME.MONO,
          fontSize: '14px',
          color: '#ffe9a8',
        })
        .setOrigin(0.5);

      const levels = world.levels;
      levels.forEach((level, idx) => {
        const row = Math.floor(idx / COLS);
        const col = idx % COLS;
        const itemsInRow = Math.min(COLS, levels.length - row * COLS);
        this.createCard(level, row, col, itemsInRow);
      });
    }

    this.statusText = this.add
      .text(GAME.WIDTH / 2, 424, '', {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        color: '#3bf0e4',
      })
      .setOrigin(0.5);

    new Button(this, GAME.WIDTH / 2, 458, 'Play AI Glitch Stage (G)', {
      primary: true,
      width: 280,
      height: 40,
      onClick: () => void this.launchAiGlitch(),
    });

    this.add
      .text(
        GAME.WIDTH / 2,
        GAME.HEIGHT - 22,
        '← → ↑ ↓ select   ENTER play   1-9 quick play   G AI stage   U unlock all   ESC back',
        { fontFamily: GAME.MONO, fontSize: '12px', color: '#dbe7ff' },
      )
      .setOrigin(0.5);

    this.select(0);

    this.input.keyboard?.on('keydown-LEFT', () => this.move(-1));
    this.input.keyboard?.on('keydown-RIGHT', () => this.move(1));
    this.input.keyboard?.on('keydown-UP', () => this.move(-COLS));
    this.input.keyboard?.on('keydown-DOWN', () => this.move(COLS));
    this.input.keyboard?.on('keydown-ENTER', () => this.startSelected());
    this.input.keyboard?.on('keydown-SPACE', () => this.startSelected());
    this.input.keyboard?.on('keydown-G', () => void this.launchAiGlitch());
    this.input.keyboard?.on('keydown-U', () => {
      save.unlockAll(WORLDS.flatMap((w) => w.levels.map((l) => l.id)));
      sound.playCheckpoint();
      this.scene.restart();
    });
    this.input.keyboard?.on('keydown-ESC', () => this.scene.start(SCENES.TITLE));
    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      const match = /^Digit([1-9])$/.exec(event.code);
      if (!match) return;
      const index = Number(match[1]) - 1;
      if (index < this.cards.length) {
        this.select(index);
        this.startSelected();
      }
    });
  }

  private createCard(level: LevelDef, row: number, col: number, itemsInRow: number): void {
    const unlocked = save.isUnlocked(level.id);
    const width = 228;
    const height = 124;
    const gapX = 24;
    const gapY = 18;

    const totalRowW = itemsInRow * width + (itemsInRow - 1) * gapX;
    const x = GAME.WIDTH / 2 - totalRowW / 2 + width / 2 + col * (width + gapX);
    const y = 198 + row * (height + gapY);

    const lvlTheme = resolveTheme(level.theme);

    const frame = this.add.rectangle(0, 0, width, height, 0x16202e, 0.94).setOrigin(0.5);
    frame.setStrokeStyle(2, 0xffffff, 0.2);

    const accentBar = this.add
      .rectangle(0, -height / 2 + 3, width - 8, 4, lvlTheme.accent, unlocked ? 0.95 : 0.35)
      .setOrigin(0.5);

    const number = this.add
      .text(0, -height / 2 + 13, `${level.id}  ·  ${level.theme ?? 'meadow'}`, {
        fontFamily: GAME.MONO,
        fontSize: '11px',
        color: '#9fb4cc',
      })
      .setOrigin(0.5, 0);

    const name = this.add
      .text(0, -10, level.name, {
        fontFamily: GAME.FONT,
        fontSize: '20px',
        fontStyle: 'bold',
        color: unlocked ? '#ffffff' : '#7d8ea6',
        align: 'center',
        wordWrap: { width: width - 24 },
      })
      .setOrigin(0.5);

    const best = save.bestFor(level.id);
    const stats = this.add
      .text(0, 22, best ? `best  ${best.coins} coins · ${best.score} pts` : 'not played yet', {
        fontFamily: GAME.MONO,
        fontSize: '11px',
        color: '#b9c9dd',
        align: 'center',
      })
      .setOrigin(0.5);

    const badge = this.add
      .text(0, height / 2 - 18, unlocked ? 'PLAY' : 'LOCKED (press U)', {
        fontFamily: GAME.FONT,
        fontSize: '12px',
        fontStyle: 'bold',
        color: unlocked ? '#7ef2d0' : '#f87171',
      })
      .setOrigin(0.5);

    const container = this.add.container(x, y, [frame, accentBar, number, name, stats, badge]);
    container.setSize(width, height);
    container.setInteractive({ useHandCursor: true });

    const cardIndex = this.cards.length;
    container.on('pointerover', () => this.select(cardIndex));
    container.on('pointerdown', () => {
      this.select(cardIndex);
      this.startSelected();
    });

    this.cards.push({ level, container, frame, locked: !unlocked });
  }

  private select(index: number): void {
    if (this.cards.length === 0) return;
    this.selected = ((index % this.cards.length) + this.cards.length) % this.cards.length;
    this.cards.forEach((card, i) => {
      const active = i === this.selected;
      card.frame.setStrokeStyle(active ? 3 : 2, active ? 0xffd166 : 0xffffff, active ? 0.95 : 0.2);
      card.frame.setFillStyle(active ? 0x1f2d40 : 0x16202e, 0.94);
    });
  }

  private move(delta: number): void {
    sound.playLand();
    this.select(this.selected + delta);
  }

  private startSelected(): void {
    const card = this.cards[this.selected];
    if (!card) return;

    if (card.locked) {
      sound.playHurt();
      this.cameras.main.shake(120, 0.004);
      this.statusText.setText('Locked! Beat the previous stage or press U to unlock all.');
      return;
    }

    sound.playCoin();
    gameState.startRun(card.level.id);
    this.scene.start(SCENES.GAME, { levelId: card.level.id });
  }

  private async launchAiGlitch(): Promise<void> {
    if (this.aiBusy) return;
    this.aiBusy = true;
    this.statusText.setText('AI Architect: synthesizing Glitch Stage...');

    const { level } = await generateOrFallbackGlitchLevel(this.glitchSeed++);
    this.aiBusy = false;
    sound.playCrystal();
    gameState.startRun(level.id);
    this.scene.start(SCENES.GAME, { levelId: level.id });
  }
}