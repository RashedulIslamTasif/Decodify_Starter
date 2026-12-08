import { describe, expect, it } from 'vitest';
import { buildFallbackGlitchLevel, getFallbackHint } from '@/ai/AiDirector';
import level11 from '@/levels/world1/1-1.json';
import level12 from '@/levels/world1/1-2.json';
import level13 from '@/levels/world1/1-3.json';
import level14 from '@/levels/world1/1-4.json';
import level15 from '@/levels/world1/1-5.json';
import { validateLevel } from '@/utils/validateLevel';

describe('All levels & AI fallback validation', () => {
  it('validates levels 1-1 through 1-5 with zero errors', () => {
    expect(validateLevel(level11, '1-1').errors).toEqual([]);
    expect(validateLevel(level12, '1-2').errors).toEqual([]);
    expect(validateLevel(level13, '1-3').errors).toEqual([]);
    expect(validateLevel(level14, '1-4').errors).toEqual([]);
    expect(validateLevel(level15, '1-5').errors).toEqual([]);
  });

  it('produces a valid deterministic fallback Glitch Level when AI is offline', () => {
    const glitch = buildFallbackGlitchLevel(3);
    expect(validateLevel(glitch, 'ai-glitch').errors).toEqual([]);
  });

  it('returns non-empty deterministic fallback hints for every stage', () => {
    for (const id of ['1-1', '1-2', '1-3', '1-4', '1-5']) {
      expect(getFallbackHint(id, 2).length).toBeGreaterThan(10);
    }
  });
});