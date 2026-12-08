import { bus } from '@/core/EventBus';

const MUTE_KEY = 'decodify.muted.v1';

/**
 * Zero-dependency Web Audio retro synthesizer.
 * Works completely offline, never throws if AudioContext is blocked or missing.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private isMuted = false;

  constructor() {
    try {
      if (typeof localStorage !== 'undefined') {
        this.isMuted = localStorage.getItem(MUTE_KEY) === '1';
      }
    } catch {
      this.isMuted = false;
    }
  }

  get muted(): boolean {
    return this.isMuted;
  }

  toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(MUTE_KEY, this.isMuted ? '1' : '0');
      }
    } catch {
      // ignore
    }
    bus.emit('audio:muted', { muted: this.isMuted });
    if (!this.isMuted) this.playPhase();
    return this.isMuted;
  }

  private context(): AudioContext | null {
    if (this.isMuted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      this.ctx = new Ctor();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freqStart: number,
    freqEnd: number,
    durationSec: number,
    type: OscillatorType = 'square',
    gainPeak = 0.08,
    delaySec = 0,
  ): void {
    const ctx = this.context();
    if (!ctx) return;

    try {
      const now = ctx.currentTime + delaySec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(30, freqStart), now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + durationSec);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + durationSec + 0.02);
    } catch {
      // ignore audio errors
    }
  }

  playJump(): void {
    this.tone(240, 560, 0.12, 'square', 0.07);
  }

  playDash(): void {
    this.tone(720, 140, 0.14, 'sawtooth', 0.09);
    this.tone(420, 220, 0.12, 'triangle', 0.06, 0.02);
  }

  playLand(): void {
    this.tone(130, 65, 0.06, 'triangle', 0.05);
  }

  playCoin(): void {
    this.tone(988, 988, 0.06, 'square', 0.06);
    this.tone(1319, 1319, 0.12, 'square', 0.06, 0.055);
  }

  playCrystal(): void {
    this.tone(660, 880, 0.07, 'triangle', 0.08);
    this.tone(990, 1320, 0.09, 'sine', 0.08, 0.05);
    this.tone(1320, 1760, 0.12, 'sine', 0.07, 0.1);
  }

  playPhase(): void {
    this.tone(330, 660, 0.08, 'triangle', 0.08);
    this.tone(660, 440, 0.08, 'sine', 0.06, 0.05);
  }

  playSpring(): void {
    this.tone(200, 900, 0.2, 'triangle', 0.09);
  }

  playStomp(): void {
    this.tone(260, 110, 0.09, 'sawtooth', 0.09);
    this.tone(360, 540, 0.08, 'square', 0.06, 0.04);
  }

  playHurt(): void {
    this.tone(220, 85, 0.18, 'sawtooth', 0.1);
  }

  playDie(): void {
    this.tone(340, 260, 0.12, 'sawtooth', 0.09);
    this.tone(260, 180, 0.14, 'sawtooth', 0.09, 0.11);
    this.tone(180, 90, 0.24, 'sawtooth', 0.09, 0.23);
  }

  playCheckpoint(): void {
    this.tone(523, 523, 0.07, 'triangle', 0.08);
    this.tone(659, 659, 0.07, 'triangle', 0.08, 0.07);
    this.tone(784, 1046, 0.15, 'triangle', 0.09, 0.14);
  }

  playWin(): void {
    this.tone(523, 523, 0.08, 'square', 0.07);
    this.tone(659, 659, 0.08, 'square', 0.07, 0.08);
    this.tone(784, 784, 0.08, 'square', 0.07, 0.16);
    this.tone(1046, 1046, 0.25, 'square', 0.08, 0.24);
  }
}

export const sound = new SoundEngine();