import Phaser from 'phaser';
import { fetchAdaptiveHint, fetchNpcLines, generateOrFallbackGlitchLevel } from '@/ai/AiDirector';
import { sound } from '@/audio/SoundEngine';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { TUNING } from '@/config/physics';
import { resolveTheme } from '@/config/theme';
import { registerCustomEntities } from '@/content/custom';
import { createPlayer } from '@/content/player';
import { createBackground } from '@/core/background';
import { bus } from '@/core/EventBus';
import { TEX } from '@/core/textures';
import type { BoostPad } from '@/entities/BoostPad';
import type { Checkpoint } from '@/entities/Checkpoint';
import type { Coin } from '@/entities/Coin';
import type { CrumblePlatform } from '@/entities/CrumblePlatform';
import type { DashCrystal } from '@/entities/DashCrystal';
import type { Enemy } from '@/entities/Enemy';
import type { KeyPickup } from '@/entities/KeyPickup';
import type { LockedDoor } from '@/entities/LockedDoor';
import type { MovingPlatform } from '@/entities/MovingPlatform';
import type { Npc } from '@/entities/Npc';
import type { PhaseBlock, PhaseChannel } from '@/entities/PhaseBlock';
import type { PhaseSwitch } from '@/entities/PhaseSwitch';
import type { Player } from '@/entities/Player';
import type { ShieldPickup } from '@/entities/ShieldPickup';
import type { Spring } from '@/entities/Spring';
import type { WarpPortal } from '@/entities/WarpPortal';
import { getLevel, nextLevel } from '@/levels/worlds';
import { gameState } from '@/systems/GameState';
import { input } from '@/systems/InputManager';
import { LevelManager } from '@/systems/LevelManager';
import { save } from '@/systems/SaveManager';
import { TuningPanel } from '@/ui/TuningPanel';
import type { LevelDef, RunResult } from '@/types';

export interface WorldGroups {
  coins: Phaser.Physics.Arcade.Group;
  enemies: Phaser.Physics.Arcade.Group;
  npcs: Phaser.Physics.Arcade.StaticGroup;
  springs: Phaser.Physics.Arcade.StaticGroup;
  hazards: Phaser.Physics.Arcade.StaticGroup;
  dynamicHazards: Phaser.Physics.Arcade.Group;
  platforms: Phaser.Physics.Arcade.Group;
  crumblePlatforms: Phaser.Physics.Arcade.Group;
  crystals: Phaser.Physics.Arcade.StaticGroup;
  phaseBlocks: Phaser.Physics.Arcade.StaticGroup;
  switches: Phaser.Physics.Arcade.StaticGroup;
  checkpoints: Phaser.Physics.Arcade.StaticGroup;
  updrafts: Phaser.Physics.Arcade.Group;
  shields: Phaser.Physics.Arcade.StaticGroup;
  portals: Phaser.Physics.Arcade.StaticGroup;
  keys: Phaser.Physics.Arcade.StaticGroup;
  lockedDoors: Phaser.Physics.Arcade.StaticGroup;
  boostPads: Phaser.Physics.Arcade.StaticGroup;
}

interface GameSceneData {
  levelId?: string;
}

export class GameScene extends Phaser.Scene {
  groups!: WorldGroups;
  level!: LevelManager;
  player!: Player;
  levelDef!: LevelDef;

  private finished = false;
  private dying = false;
  private keysHeld = 0;
  private tuning?: TuningPanel;
  private phase: PhaseChannel = 'A';
  private glitchGenerating = false;
  private glitchSeed = 1;
  private platformPrev = new Map<MovingPlatform, { x: number; y: number }>();

  constructor() {
    super(SCENES.GAME);
  }

  create(data: GameSceneData): void {
    registerCustomEntities();

    const levelId = data.levelId ?? gameState.currentLevelId;
    const def = getLevel(levelId);
    if (!def) {
      this.scene.start(SCENES.LEVEL_SELECT);
      return;
    }

    this.levelDef = def;
    this.finished = false;
    this.dying = false;
    this.keysHeld = 0;
    this.phase = 'A';
    this.platformPrev.clear();
    gameState.startLevel(def.id);
    input.clearTransient();

    this.physics.world.gravity.y = TUNING.gravity;

    const theme = resolveTheme(def.theme);
    createBackground(this, theme, (def.map[0]?.length ?? 0) * GAME.TILE_SIZE);

    this.groups = {
      coins: this.physics.add.group({ allowGravity: false }),
      enemies: this.physics.add.group(),
      npcs: this.physics.add.staticGroup(),
      springs: this.physics.add.staticGroup(),
      hazards: this.physics.add.staticGroup(),
      dynamicHazards: this.physics.add.group({ allowGravity: false }),
      platforms: this.physics.add.group({ allowGravity: false }),
      crumblePlatforms: this.physics.add.group({ allowGravity: false, immovable: true }),
      crystals: this.physics.add.staticGroup(),
      phaseBlocks: this.physics.add.staticGroup(),
      switches: this.physics.add.staticGroup(),
      checkpoints: this.physics.add.staticGroup(),
      updrafts: this.physics.add.group({ allowGravity: false }),
      shields: this.physics.add.staticGroup(),
      portals: this.physics.add.staticGroup(),
      keys: this.physics.add.staticGroup(),
      lockedDoors: this.physics.add.staticGroup(),
      boostPads: this.physics.add.staticGroup(),
    };

    this.level = new LevelManager(this, def);
    this.level.build();
    this.applyPhaseToBlocks();

    const defaultSpawn = this.level.tileToWorld(def.playerStart.x, def.playerStart.y);
    const spawn = gameState.checkpoint ?? defaultSpawn;
    this.player = createPlayer(this, spawn.x, spawn.y);

    this.setupCamera();
    this.setupCollisions();

    this.scene.launch(SCENES.HUD, { levelId: def.id });
    this.scene.bringToTop(SCENES.HUD);

    bus.emit('level:started', {
      levelId: def.id,
      name: def.name,
      hint: def.hint,
      lives: gameState.lives,
      coins: gameState.coins,
      score: gameState.score,
    });
    bus.emit('phase:changed', { phase: this.phase });
    bus.emit('dash:changed', { ready: true });

    this.wireAiSystems();
    this.bindKeys();

    this.events.once('shutdown', () => {
      this.scene.stop(SCENES.HUD);
      this.tuning?.destroy();
      this.tuning = undefined;
    });
  }

  override update(time: number, delta: number): void {
    if (!this.level || !this.player) return;

    this.physics.world.gravity.y = TUNING.gravity;

    if (input.consumeMute()) sound.toggleMute();
    if (this.finished || this.dying) return;

    if (input.consumePhase() && this.groups.phaseBlocks.getLength() > 0) {
      this.flipPhase();
    }

    gameState.levelTimeMs += delta;
    bus.emit('timer:updated', { ms: gameState.levelTimeMs });

    this.player.update(time, delta);
    this.carryRiders();

    if (this.player.y > this.level.heightPx + 120) this.killPlayer();
  }

  private setupCamera(): void {
    const cam = this.cameras.main;
    cam.setBounds(0, 0, this.level.widthPx, Math.max(this.level.heightPx, GAME.HEIGHT));
    cam.startFollow(this.player, true, 0.14, 0.14);
    cam.setDeadzone(150, 90);
    cam.fadeIn(220, 0, 0, 0);
  }

  private setupCollisions(): void {
    this.physics.add.collider(this.player, this.level.solids);
    this.physics.add.collider(
      this.player,
      this.level.oneways,
      undefined,
      () => !this.player.isDroppingThrough(this.time.now),
    );
    this.physics.add.collider(this.player, this.groups.platforms);
    this.physics.add.collider(this.player, this.groups.crumblePlatforms, (_p, obj) => {
      const plat = obj as unknown as CrumblePlatform;
      if (this.player.body.bottom <= plat.body.top + 10) {
        plat.trigger();
      }
    });
    this.physics.add.collider(
      this.player,
      this.groups.phaseBlocks,
      undefined,
      (_p, block) => (block as PhaseBlock).isActive,
    );
    this.physics.add.collider(this.player, this.groups.lockedDoors, (_p, obj) => {
      const door = obj as unknown as LockedDoor;
      if (this.keysHeld > 0) {
        this.keysHeld -= 1;
        door.unlock();
        sound.playWin();
        this.burst(door.x, door.y, 0xfacc15, 16);
        this.popupText(door.x, door.y - 24, 'UNLOCKED!', '#facc15');
        this.cameras.main.shake(65, 0.003);
      } else if (door.canWarn(this.time.now)) {
        sound.playLand();
        this.popupText(door.x, door.y - 24, 'NEED KEY!', '#ff6b6b');
        bus.emit('toast', { text: 'Locked Gate! Grab the Golden Key-Card first.' });
      }
    });

    this.physics.add.collider(this.groups.enemies, this.level.solids);
    this.physics.add.collider(this.groups.enemies, this.level.oneways);
    this.physics.add.collider(this.groups.enemies, this.groups.platforms);
    this.physics.add.collider(this.groups.enemies, this.groups.crumblePlatforms);
    this.physics.add.collider(this.groups.enemies, this.groups.enemies);

    this.physics.add.overlap(this.player, this.groups.coins, (_p, obj) => {
      this.handleCoin(obj as Coin);
    });

    this.physics.add.overlap(this.player, this.groups.crystals, (_p, obj) => {
      this.handleCrystal(obj as DashCrystal);
    });

    this.physics.add.overlap(this.player, this.groups.shields, (_p, obj) => {
      this.handleShield(obj as ShieldPickup);
    });

    this.physics.add.overlap(this.player, this.groups.keys, (_p, obj) => {
      this.handleKey(obj as unknown as KeyPickup);
    });

    this.physics.add.overlap(this.player, this.groups.boostPads, (_p, obj) => {
      const pad = obj as unknown as BoostPad;
      if (!pad.canBoost(this.time.now)) return;
      this.player.applyBoost(pad.dir);
      sound.playDash();
      this.burst(pad.x, pad.y, 0x3bf0e4, 8);
      this.popupText(pad.x, pad.y - 16, 'BOOST!', '#3bf0e4');
    });

    this.physics.add.overlap(this.player, this.groups.portals, (_p, obj) => {
      this.handlePortal(obj as unknown as WarpPortal);
    });

    this.physics.add.overlap(this.player, this.groups.switches, (_p, obj) => {
      if ((obj as PhaseSwitch).canTrigger(this.time.now)) {
        this.flipPhase();
      }
    });

    this.physics.add.overlap(this.player, this.groups.checkpoints, (_p, obj) => {
      this.handleCheckpoint(obj as Checkpoint);
    });

    this.physics.add.overlap(this.player, this.groups.enemies, (_p, obj) => {
      this.handleEnemy(obj as Enemy);
    });

    this.physics.add.overlap(this.player, this.groups.hazards, (_p, obj) => {
      const sprite = obj as Phaser.GameObjects.Sprite;
      this.hitHazard(sprite.x);
    });

    this.physics.add.overlap(this.player, this.groups.dynamicHazards, (_p, obj) => {
      const toggleable = obj as { isHazardActive?: () => boolean; x: number };
      if (toggleable.isHazardActive && !toggleable.isHazardActive()) return;
      this.hitHazard(toggleable.x);
    });

    this.physics.add.overlap(this.player, this.groups.updrafts, () => {
      if (this.player.isDashing) return;
      const vy = this.player.body.velocity.y;
      this.player.body.setVelocityY(Math.max(vy - 46, -340));
    });

    this.physics.add.overlap(this.player, this.groups.springs, (_p, obj) => {
      this.handleSpring(obj as Spring);
    });

    this.physics.add.overlap(this.player, this.groups.npcs, (_p, obj) => {
      (obj as Npc).talk(this.time.now);
    });

    if (this.level.goal) {
      this.physics.add.overlap(this.player, this.level.goal, () => {
        this.completeLevel();
      });
    }
  }

  private bindKeys(): void {
    this.input.keyboard?.on('keydown-ESC', () => this.pauseGame());
    this.input.keyboard?.on('keydown-P', () => this.pauseGame());
    this.input.keyboard?.on('keydown-R', () => {
      if (!this.finished) {
        gameState.clearCheckpoint();
        this.scene.restart({ levelId: this.levelDef.id });
      }
    });
    this.input.keyboard?.on('keydown-BACKTICK', () => {
      if (!this.tuning) this.tuning = new TuningPanel(this);
      this.tuning.toggle();
    });
    this.input.keyboard?.on('keydown-G', () => {
      if (this.finished || this.dying || this.glitchGenerating) return;
      void this.launchAiGlitchLevel();
    });
  }

  private wireAiSystems(): void {
    const npc = this.groups.npcs.getChildren()[0] as Npc | undefined;
    if (npc) {
      void fetchNpcLines(npc.npcName, this.levelDef).then((lines) => {
        if (lines && npc.active) npc.setLines(lines);
      });
    }

    if (gameState.levelDeaths >= 2) {
      const targetLevelId = this.levelDef.id;
      void fetchAdaptiveHint(this.levelDef, gameState.levelDeaths, gameState.coins).then((tip) => {
        if (this.scene.isActive() && this.levelDef.id === targetLevelId) {
          bus.emit('toast', { text: `AI Coach: ${tip}` });
        }
      });
    }
  }

  private async launchAiGlitchLevel(): Promise<void> {
    this.glitchGenerating = true;
    bus.emit('toast', { text: 'AI Architect: synthesizing Glitch Sector...' });

    const seed = this.glitchSeed++;
    const { level, fromAi } = await generateOrFallbackGlitchLevel(seed);
    this.glitchGenerating = false;

    if (!this.scene.isActive() || this.finished) return;
    bus.emit('toast', {
      text: fromAi ? `AI Generated: ${level.name}` : `Offline Fallback: ${level.name}`,
    });
    gameState.startRun(level.id);
    this.scene.restart({ levelId: level.id });
  }

  private flipPhase(): void {
    this.phase = this.phase === 'A' ? 'B' : 'A';
    sound.playPhase();
    this.applyPhaseToBlocks();
    bus.emit('phase:changed', { phase: this.phase });
    this.cameras.main.shake(45, 0.002);
  }

  private applyPhaseToBlocks(): void {
    for (const child of this.groups.phaseBlocks.getChildren()) {
      (child as PhaseBlock).setPhase(this.phase);
    }
  }

  private handleCoin(coin: Coin): void {
    if (!coin.collect()) return;
    gameState.addCoin();
    sound.playCoin();
    this.burst(coin.x, coin.y, 0xffd166, 7);
    this.popupText(coin.x, coin.y - 10, '+10', '#ffd166');
  }

  private handleCrystal(crystal: DashCrystal): void {
    if (!crystal.consume()) return;
    this.player.refillDash();
    gameState.addScore(25);
    sound.playCrystal();
    this.burst(crystal.x, crystal.y, 0x3bf0e4, 10);
    this.popupText(crystal.x, crystal.y - 10, 'DASH+', '#3bf0e4');
  }

  private handleShield(shield: ShieldPickup): void {
    if (!shield.collect()) return;
    this.player.grantShield();
    gameState.addScore(50);
    sound.playCheckpoint();
    this.burst(shield.x, shield.y, 0x38bdf8, 12);
    this.popupText(shield.x, shield.y - 12, 'SHIELD ON!', '#38bdf8');
  }

  private handleKey(key: KeyPickup): void {
    if (!key.collect()) return;
    this.keysHeld += 1;
    gameState.addScore(75);
    sound.playCrystal();
    this.burst(key.x, key.y, 0xfacc15, 12);
    this.popupText(key.x, key.y - 12, 'KEY +1', '#facc15');
    bus.emit('toast', { text: 'Key-Card acquired! Unlock the Vault Gate.' });
  }

  private handlePortal(portal: WarpPortal): void {
    if (!portal.canWarp(this.time.now)) return;
    this.burst(this.player.x, this.player.y, 0xc084fc, 12);
    this.player.setPosition(portal.destX, portal.destY);
    this.player.body.setVelocity(0, -140);
    this.player.refillDash();
    sound.playCrystal();
    this.burst(portal.destX, portal.destY, 0xe879f9, 14);
    this.popupText(portal.destX, portal.destY - 16, 'WARP!', '#e879f9');
  }

  private handleCheckpoint(cp: Checkpoint): void {
    if (!cp.activate()) return;
    gameState.setCheckpoint(cp.x, cp.y);
    sound.playCheckpoint();
    this.burst(cp.x, cp.y - 12, 0x7ef2d0, 12);
    this.popupText(cp.x, cp.y - 26, 'SAVED!', '#7ef2d0');
    bus.emit('toast', { text: 'Checkpoint saved!' });
  }

  private hitHazard(fromX: number): void {
    if (this.player.isInvulnerable(this.time.now)) return;
    if (this.player.consumeShield(fromX, this.time.now)) {
      this.burst(this.player.x, this.player.y, 0x38bdf8, 12);
      this.popupText(this.player.x, this.player.y - 18, 'SHIELD SAVED!', '#38bdf8');
      this.cameras.main.shake(90, 0.005);
      return;
    }
    this.killPlayer();
  }

  private handleEnemy(enemy: Enemy): void {
    if (!enemy.alive) return;

    const player = this.player;
    const stomping = player.body.velocity.y > 40 && player.body.bottom <= enemy.body.top + 18;

    if (stomping || player.isDashing) {
      enemy.kill();
      if (stomping) player.bounce();
      else player.refillDash();
      gameState.addScore(enemy.points);
      sound.playStomp();
      this.burst(enemy.x, enemy.y, 0x9a6cff, 10);
      this.popupText(enemy.x, enemy.y - 12, `+${enemy.points}`, '#c084fc');
      this.cameras.main.shake(70, 0.004);
      return;
    }

    const hadShield = player.hasShield;
    if (!player.hurt(enemy.x, this.time.now)) return;
    this.burst(player.x, player.y, hadShield ? 0x38bdf8 : 0xff6b6b, 8);
    this.cameras.main.shake(90, 0.005);
    if (hadShield) {
      this.popupText(player.x, player.y - 18, 'SHIELD SAVED!', '#38bdf8');
      return;
    }
    if (!gameState.loseLife()) this.gameOver();
  }

  private handleSpring(spring: Spring): void {
    const player = this.player;
    if (player.body.velocity.y < -50 || !spring.canTrigger()) return;
    spring.trigger();
    player.springBounce();
    this.burst(spring.x, spring.y - 8, 0xff8ba5, 8);
  }

  private killPlayer(): void {
    if (this.dying || this.finished) return;
    this.dying = true;

    this.player.kill();
    gameState.recordDeath();
    const alive = gameState.loseLife();
    this.cameras.main.shake(150, 0.009);

    this.time.delayedCall(780, () => {
      if (alive) this.scene.restart({ levelId: this.levelDef.id });
      else this.gameOver();
    });
  }

  private gameOver(): void {
    if (this.finished) return;
    this.time.delayedCall(120, () => this.finishRun('gameover'));
  }

  private completeLevel(): void {
    if (this.finished || this.dying) return;
    this.finished = true;

    this.player.body.setVelocity(0, 0);
    this.player.body.enable = false;
    sound.playWin();

    save.recordBest(this.levelDef.id, {
      coins: gameState.levelCoins,
      score: gameState.score,
    });

    const next = nextLevel(this.levelDef.id);
    if (next) save.unlock(next.id);

    bus.emit('level:complete', {
      levelId: this.levelDef.id,
      coins: gameState.levelCoins,
      score: gameState.score,
      lives: gameState.lives,
    });

    this.burst(this.player.x, this.player.y - 24, 0x7ef2d0, 22);
    this.cameras.main.flash(180, 255, 255, 255);

    this.time.delayedCall(550, () => this.finishRun('complete'));
  }

  private finishRun(outcome: RunResult['outcome']): void {
    if (this.finished && outcome === 'gameover') return;
    this.finished = true;

    const result: RunResult = {
      outcome,
      levelId: this.levelDef.id,
      coins: gameState.coins,
      score: gameState.score,
      lives: outcome === 'gameover' ? 0 : gameState.lives,
      elapsedMs: gameState.levelTimeMs,
    };

    this.scene.stop(SCENES.HUD);
    this.scene.start(SCENES.RESULT, result);
  }

  private pauseGame(): void {
    if (this.finished || this.dying) return;
    this.scene.pause();
    this.scene.launch(SCENES.PAUSE, { levelId: this.levelDef.id });
  }

  private carryRiders(): void {
    const body = this.player.body;
    const seen = new Set<MovingPlatform>();

    for (const child of this.groups.platforms.getChildren()) {
      const platform = child as MovingPlatform;
      const platformBody = platform.body;
      if (!platformBody || !platformBody.enable) continue;

      seen.add(platform);
      const prev = this.platformPrev.get(platform);
      const dx = prev ? platform.x - prev.x : 0;
      const dy = prev ? platform.y - prev.y : 0;
      this.platformPrev.set(platform, { x: platform.x, y: platform.y });
      if (dx === 0 && dy === 0) continue;

      if (!body.blocked.down) continue;
      if (Math.abs(body.bottom - platformBody.top) > 8) continue;
      if (body.right <= platformBody.left || body.left >= platformBody.right) continue;

      this.player.x += dx;
      this.player.y += dy;
    }

    for (const platform of this.platformPrev.keys()) {
      if (!seen.has(platform)) this.platformPrev.delete(platform);
    }
  }

  private popupText(x: number, y: number, label: string, color: string): void {
    const txt = this.add
      .text(x, y, label, {
        fontFamily: GAME.MONO,
        fontSize: '12px',
        fontStyle: 'bold',
        color,
        stroke: '#0b1220',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.effects + 1);

    this.tweens.add({
      targets: txt,
      y: y - 24,
      alpha: 0,
      duration: 550,
      onComplete: () => txt.destroy(),
    });
  }

  private burst(x: number, y: number, tint: number, quantity: number): void {
    const emitter = this.add.particles(x, y, TEX.particle, {
      speed: { min: 60, max: 190 },
      angle: { min: 200, max: 340 },
      lifespan: 420,
      gravityY: 520,
      scale: { start: 0.9, end: 0 },
      alpha: { start: 1, end: 0 },
      tint,
      emitting: false,
    });
    emitter.setDepth(DEPTH.effects);
    emitter.explode(quantity);
    this.time.delayedCall(700, () => emitter.destroy());
  }
}