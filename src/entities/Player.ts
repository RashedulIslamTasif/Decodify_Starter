import Phaser from 'phaser';
import { sound } from '@/audio/SoundEngine';
import { DEPTH } from '@/config/game';
import { TUNING } from '@/config/physics';
import { bus } from '@/core/EventBus';
import { TEX } from '@/core/textures';
import { input } from '@/systems/InputManager';
import { approach } from '@/utils/math';
import type { PlayerSpec } from '@/content/player';

export const PLAYER_ANIM = {
  idle: 'player-idle',
  run: 'player-run',
  jump: 'player-jump',
  fall: 'player-fall',
  hurt: 'player-hurt',
} as const;

export class Player extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;

  readonly spec: PlayerSpec;
  dead = false;
  hasShield = false;

  private coyote = 0;
  private buffer = 0;
  private jumpCutDone = true;
  private invulnUntil = 0;
  private boostUntil = 0;
  private facing = 1;
  private wasOnGround = false;

  private dashRemainingMs = 0;
  private dashReadyAt = 0;
  private dashRefilledInAir = true;
  private dashDir = { x: 1, y: 0 };
  private afterimageAt = 0;
  private lastEmittedDashReady = true;
  private dropThroughUntil = 0;
  private shieldAura: Phaser.GameObjects.Arc;

  constructor(scene: Phaser.Scene, x: number, y: number, spec: PlayerSpec) {
    super(scene, x, y, spec.texture, spec.anims.idle[0] ?? 0);
    this.spec = spec;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDepth(DEPTH.player);
    this.body.setSize(spec.body.width, spec.body.height);
    this.body.setOffset(spec.body.offsetX, spec.body.offsetY);
    this.body.setCollideWorldBounds(false);
    this.play(PLAYER_ANIM.idle);

    this.shieldAura = scene.add
      .circle(x, y, 20, 0x38bdf8, 0.14)
      .setStrokeStyle(2, 0x38bdf8, 0.85)
      .setDepth(DEPTH.player + 1)
      .setVisible(false);

    this.once('destroy', () => this.shieldAura.destroy());
  }

  get direction(): number {
    return this.facing;
  }

  get isDashing(): boolean {
    return this.dashRemainingMs > 0;
  }

  isDroppingThrough(time = this.scene.time.now): boolean {
    return time < this.dropThroughUntil;
  }

  isInvulnerable(time: number): boolean {
    return time < this.invulnUntil || this.isDashing;
  }

  applyBoost(dir: number, durationMs = 280): void {
    this.boostUntil = this.scene.time.now + durationMs;
    this.facing = dir < 0 ? -1 : 1;
    this.setFlipX(this.facing < 0);
    this.body.setMaxVelocity(TUNING.dashSpeed * 1.2, TUNING.maxFall);
    this.body.setVelocity(this.facing * 530, Math.min(this.body.velocity.y, -90));
  }

  grantShield(): void {
    this.hasShield = true;
    this.shieldAura.setVisible(true);
  }

  consumeShield(fromX: number, time: number): boolean {
    if (!this.hasShield) return false;
    this.hasShield = false;
    this.shieldAura.setVisible(false);
    this.invulnUntil = time + TUNING.invulnMs;
    const away = this.x < fromX ? -1 : 1;
    this.body.setVelocity(away * TUNING.knockbackX, -TUNING.knockbackY);
    sound.playHurt();
    return true;
  }

  refillDash(): void {
    this.dashRefilledInAir = true;
    this.dashReadyAt = 0;
    this.emitDashState(true);
  }

  override update(time: number, delta: number): void {
    this.shieldAura.setPosition(this.x, this.y);
    if (this.hasShield) {
      this.shieldAura.setScale(1 + 0.08 * Math.sin(time * 0.008));
    }

    if (this.dead) return;

    const dt = Math.min(delta, 40) / 1000;
    const onGround = this.body.blocked.down;

    if (onGround && !this.wasOnGround) {
      sound.playLand();
      this.spawnDust(4);
    }
    this.wasOnGround = onGround;

    if (onGround) {
      this.dashRefilledInAir = true;
    }

    const canDash = this.dashRefilledInAir && time >= this.dashReadyAt;
    this.emitDashState(canDash);

    if (onGround && input.down) {
      this.dropThroughUntil = time + 190;
    }

    if (input.consumeDash() && canDash && this.dashRemainingMs <= 0) {
      this.startDash(time);
      return;
    }

    if (this.dashRemainingMs > 0) {
      this.dashRemainingMs -= delta;
      this.body.setAllowGravity(false);
      this.body.setMaxVelocity(TUNING.dashSpeed * 1.2, TUNING.dashSpeed * 1.2);
      this.body.setVelocity(this.dashDir.x * TUNING.dashSpeed, this.dashDir.y * TUNING.dashSpeed);

      if (time >= this.afterimageAt) {
        this.afterimageAt = time + 32;
        this.spawnAfterimage();
      }

      if (this.dashRemainingMs <= 0) {
        this.body.setAllowGravity(true);
        this.body.setVelocity(this.body.velocity.x * 0.55, this.body.velocity.y * 0.45);
      }
      return;
    }

    this.body.setAllowGravity(true);
    const boosted = time < this.boostUntil;
    this.body.setMaxVelocity(boosted ? TUNING.dashSpeed * 1.2 : TUNING.maxRun * 2.2, TUNING.maxFall);

    this.coyote = onGround ? TUNING.coyoteMs : Math.max(0, this.coyote - delta);
    if (input.consumeJump()) this.buffer = TUNING.jumpBufferMs;
    else this.buffer = Math.max(0, this.buffer - delta);

    const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (!boosted) {
      const target = dir * TUNING.maxRun;
      const accel = onGround ? (dir !== 0 ? TUNING.runAccel : TUNING.runDecel) : TUNING.airAccel;
      this.body.setVelocityX(approach(this.body.velocity.x, target, accel * dt));
    }

    if (dir !== 0) {
      this.facing = dir;
      this.setFlipX(dir < 0);
    }

    if (this.buffer > 0) {
      if (this.coyote > 0) {
        this.body.setVelocityY(-TUNING.jumpVelocity);
        this.buffer = 0;
        this.coyote = 0;
        this.jumpCutDone = false;
        sound.playJump();
        this.spawnDust(5);
      } else if (this.tryAirJump()) {
        this.buffer = 0;
        this.jumpCutDone = false;
        sound.playJump();
      }
    }

    if (!input.jumpHeld && !this.jumpCutDone && this.body.velocity.y < 0) {
      this.body.setVelocityY(this.body.velocity.y * TUNING.jumpCut);
      this.jumpCutDone = true;
    }

    const vx = Math.abs(this.body.velocity.x);
    if (!onGround) {
      this.play(this.body.velocity.y < 0 ? PLAYER_ANIM.jump : PLAYER_ANIM.fall, true);
    } else if (vx > 18) {
      this.play(PLAYER_ANIM.run, true);
    } else {
      this.play(PLAYER_ANIM.idle, true);
    }

    this.setAlpha(this.isInvulnerable(time) ? 0.45 + 0.25 * Math.sin(time / 55) : 1);
  }

  private startDash(time: number): void {
    const dx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const dy = (input.down ? 1 : 0) - (input.up ? 1 : 0);
    let nx = dx;
    let ny = dy;
    if (nx === 0 && ny === 0) nx = this.facing;

    const len = Math.hypot(nx, ny) || 1;
    this.dashDir = { x: nx / len, y: ny / len };
    if (nx !== 0) {
      this.facing = nx > 0 ? 1 : -1;
      this.setFlipX(this.facing < 0);
    }

    this.dashRemainingMs = TUNING.dashMs;
    this.dashReadyAt = time + TUNING.dashCooldownMs;
    this.dashRefilledInAir = false;
    this.emitDashState(false);

    sound.playDash();
    this.scene.cameras.main.shake(55, 0.0028);
    this.spawnAfterimage();
  }

  private emitDashState(ready: boolean): void {
    if (this.lastEmittedDashReady === ready) return;
    this.lastEmittedDashReady = ready;
    bus.emit('dash:changed', { ready });
  }

  private spawnAfterimage(): void {
    const ghost = this.scene.add
      .sprite(this.x, this.y, this.texture.key, this.frame.name)
      .setDepth(DEPTH.player - 1)
      .setFlipX(this.flipX)
      .setTint(0x3bf0e4)
      .setAlpha(0.65);

    this.scene.tweens.add({
      targets: ghost,
      alpha: 0,
      scaleX: 0.9,
      scaleY: 0.9,
      duration: 170,
      onComplete: () => ghost.destroy(),
    });
  }

  private spawnDust(count: number): void {
    const emitter = this.scene.add.particles(this.x, this.body.bottom - 2, TEX.particle, {
      speed: { min: 25, max: 85 },
      angle: { min: 190, max: 350 },
      lifespan: 260,
      scale: { start: 0.6, end: 0 },
      alpha: { start: 0.65, end: 0 },
      tint: 0xe2e8f0,
      emitting: false,
    });
    emitter.setDepth(DEPTH.effects);
    emitter.explode(count);
    this.scene.time.delayedCall(350, () => emitter.destroy());
  }

  bounce(strength = TUNING.stompBounce): void {
    this.body.setVelocityY(-strength);
    this.jumpCutDone = true;
    this.refillDash();
  }

  protected tryAirJump(): boolean {
    return false;
  }

  springBounce(): void {
    this.body.setVelocityY(-TUNING.springVelocity);
    this.jumpCutDone = false;
    this.refillDash();
    sound.playSpring();
  }

  hurt(fromX: number, time: number): boolean {
    if (this.dead || this.isInvulnerable(time)) return false;
    if (this.consumeShield(fromX, time)) return true;

    this.invulnUntil = time + TUNING.invulnMs;
    const away = this.x < fromX ? -1 : 1;
    this.body.setVelocity(away * TUNING.knockbackX, -TUNING.knockbackY);
    this.play(PLAYER_ANIM.hurt, true);
    sound.playHurt();

    this.setTint(0xff8a8a);
    this.scene.time.delayedCall(150, () => this.clearTint());
    return true;
  }

  kill(): void {
    if (this.dead) return;
    this.dead = true;
    this.hasShield = false;
    this.shieldAura.setVisible(false);
    this.dashRemainingMs = 0;
    this.body.setAllowGravity(true);
    this.body.checkCollision.none = true;
    this.body.setVelocity(0, -260);
    this.play(PLAYER_ANIM.hurt, true);
    this.setTint(0xff6b6b);
    sound.playDie();
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      y: this.y - 48,
      duration: 550,
      delay: 120,
    });
  }
}