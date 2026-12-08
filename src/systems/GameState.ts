import { bus } from '@/core/EventBus';

class GameState {
  lives = 3;
  coins = 0;
  score = 0;
  levelCoins = 0;
  currentLevelId = '';
  levelDeaths = 0;
  levelTimeMs = 0;
  checkpoint: { x: number; y: number } | null = null;

  startRun(levelId: string): void {
    this.lives = 3;
    this.coins = 0;
    this.score = 0;
    this.currentLevelId = '';
    this.startLevel(levelId);
  }

  startLevel(levelId: string): void {
    const switchingLevel = this.currentLevelId !== levelId;
    this.currentLevelId = levelId;
    this.levelCoins = 0;
    if (switchingLevel) {
      this.levelDeaths = 0;
      this.levelTimeMs = 0;
      this.checkpoint = null;
    }
  }

  clearCheckpoint(): void {
    this.checkpoint = null;
    this.levelDeaths = 0;
    this.levelTimeMs = 0;
  }

  setCheckpoint(x: number, y: number): void {
    this.checkpoint = { x, y };
    bus.emit('checkpoint:reached', { x, y });
  }

  recordDeath(): void {
    this.levelDeaths += 1;
  }

  addCoin(): void {
    this.coins += 1;
    this.levelCoins += 1;
    this.addScore(10);
    bus.emit('coins:changed', { coins: this.coins });
  }

  addScore(points: number): void {
    this.score += points;
    bus.emit('score:changed', { score: this.score });
  }

  loseLife(): boolean {
    this.lives = Math.max(0, this.lives - 1);
    bus.emit('lives:changed', { lives: this.lives });
    return this.lives > 0;
  }

  reset(): void {
    this.lives = 3;
    this.coins = 0;
    this.score = 0;
    this.levelCoins = 0;
    this.currentLevelId = '';
    this.levelDeaths = 0;
    this.levelTimeMs = 0;
    this.checkpoint = null;
  }
}

export const gameState = new GameState();