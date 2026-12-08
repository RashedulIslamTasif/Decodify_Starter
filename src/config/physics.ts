import { TUNING_KEY } from './game';

export const TUNING = {
  gravity: 2050,
  maxFall: 920,

  runAccel: 3200,
  runDecel: 4200,
  airAccel: 2400,
  maxRun: 285,

  jumpVelocity: 690,
  jumpCut: 0.42,
  coyoteMs: 130,
  jumpBufferMs: 140,

  dashSpeed: 560,
  dashMs: 165,
  dashCooldownMs: 650,

  stompBounce: 460,
  springVelocity: 1040,

  invulnMs: 1200,
  knockbackX: 220,
  knockbackY: 320,
};

export type TuningKey = keyof typeof TUNING;

export interface TuningMeta {
  label: string;
  step: number;
  min: number;
  max: number;
  note?: string;
}

export const TUNING_META: Record<TuningKey, TuningMeta> = {
  gravity: { label: 'gravity', step: 50, min: 400, max: 4000 },
  maxFall: { label: 'max fall speed', step: 50, min: 200, max: 2000 },
  runAccel: { label: 'run accel', step: 100, min: 200, max: 6000 },
  runDecel: { label: 'run decel', step: 100, min: 200, max: 6000 },
  airAccel: { label: 'air accel', step: 100, min: 200, max: 6000 },
  maxRun: { label: 'max run speed', step: 10, min: 60, max: 600 },
  jumpVelocity: {
    label: 'jump velocity',
    step: 10,
    min: 200,
    max: 1100,
    note: 'higher = taller jump',
  },
  jumpCut: { label: 'jump cut', step: 0.05, min: 0.1, max: 1 },
  coyoteMs: { label: 'coyote time (ms)', step: 10, min: 0, max: 300 },
  jumpBufferMs: { label: 'jump buffer (ms)', step: 10, min: 0, max: 300 },
  dashSpeed: { label: 'dash speed', step: 20, min: 250, max: 1000 },
  dashMs: { label: 'dash duration (ms)', step: 10, min: 80, max: 400 },
  dashCooldownMs: { label: 'dash cooldown (ms)', step: 50, min: 100, max: 2000 },
  stompBounce: { label: 'stomp bounce', step: 10, min: 0, max: 900 },
  springVelocity: { label: 'spring power', step: 20, min: 0, max: 1800 },
  invulnMs: { label: 'invuln time (ms)', step: 100, min: 0, max: 4000 },
  knockbackX: { label: 'knockback x', step: 10, min: 0, max: 800 },
  knockbackY: { label: 'knockback y', step: 10, min: 0, max: 800 },
};

export const TUNING_KEYS = Object.keys(TUNING_META) as TuningKey[];

const DEFAULTS: Record<TuningKey, number> = { ...TUNING };

export function loadTuningOverrides(): void {
  try {
    if (typeof localStorage === 'undefined') return;
    const raw = localStorage.getItem(TUNING_KEY);
    if (!raw) return;
    const stored = JSON.parse(raw) as Partial<Record<TuningKey, number>>;
    for (const key of TUNING_KEYS) {
      const value = stored[key];
      if (typeof value === 'number' && Number.isFinite(value)) {
        TUNING[key] = value;
      }
    }
  } catch {
    // ignore
  }
}

export function saveTuningOverrides(): void {
  try {
    if (typeof localStorage === 'undefined') return;
    const out: Record<string, number> = {};
    for (const key of TUNING_KEYS) {
      if (TUNING[key] !== DEFAULTS[key]) out[key] = TUNING[key];
    }
    localStorage.setItem(TUNING_KEY, JSON.stringify(out));
  } catch {
    // ignore
  }
}

export function resetTuning(): void {
  for (const key of TUNING_KEYS) TUNING[key] = DEFAULTS[key];
  try {
    if (typeof localStorage !== 'undefined') localStorage.removeItem(TUNING_KEY);
  } catch {
    // ignore
  }
}