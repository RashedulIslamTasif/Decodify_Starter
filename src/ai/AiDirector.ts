import { ask, askJson, askLines } from '@/ai/client';
import { registerLevel } from '@/levels/worlds';
import { validateLevel } from '@/utils/validateLevel';
import type { LevelDef } from '@/types';

const FALLBACK_HINTS: Record<string, string[]> = {
  '1-1': ['Hold Jump longer for higher leaps, and stomp Walkers from above!'],
  '1-2': ['Time your jump onto the moving platform, and use Springs for high coins.'],
  '1-3': ['Press Shift/K to Air-Dash! Touch Cyan Crystals mid-air to refresh your Dash.'],
  '1-4': ['Press E (or touch the orb) to flip Cyan/Magenta Phase Blocks mid-jump!'],
  '1-5': ['Reach the Checkpoint first, then chain Dash Crystals and Phase Switches!'],
};

export function getFallbackHint(levelId: string, deaths: number): string {
  const pool = FALLBACK_HINTS[levelId] ?? [
    'Use Air-Dash (Shift/K) to clear wide gaps and shatter Drones!',
  ];
  return pool[deaths % pool.length];
}

export async function fetchAdaptiveHint(
  level: LevelDef,
  deaths: number,
  coins: number,
): Promise<string> {
  const prompt = `Player died ${deaths} times in "${level.name}" (theme: ${level.theme ?? 'meadow'}, coins: ${coins}) in Decodify, a 2D platformer with Air-Dash (Shift/K) and Phase-Shift blocks (E). Give ONE encouraging tactical tip under 16 words.`;

  const aiReply = await Promise.race([
    ask(prompt, { temperature: 0.7 }),
    new Promise<null>((resolve) => setTimeout(() => resolve(null), 4500)),
  ]);

  return aiReply ?? getFallbackHint(level.id, deaths);
}

export async function fetchNpcLines(npcName: string, level: LevelDef): Promise<string[] | null> {
  return askLines(
    `You are ${npcName}, a witty cyber-guide in 2D platformer Decodify. Level: "${level.name}" (${level.theme ?? 'meadow'}). Write 3 short lines (max 11 words each) hinting at Air-Dash (Shift/K) or Phase-Shift (E). No quotes, no numbering.`,
  );
}

export function buildFallbackGlitchLevel(seed = 1): LevelDef {
  const themes: LevelDef['theme'][] = ['cyber', 'volcano', 'dusk'];
  const theme = themes[seed % themes.length];
  return {
    id: 'ai-glitch',
    world: 1,
    name: `Glitch Sector #${seed}`,
    theme,
    playerStart: { x: 2, y: 13 },
    legend: { '#': 'solid', '=': 'oneway', '^': 'spike', S: 'spring' },
    hint: 'Synthesized Glitch Sector! Dash (Shift/K) and Phase-Shift (E) to survive.',
    map: [
      '........................................................',
      '........................................................',
      '........................................................',
      '........................................................',
      '........................................................',
      '........................................................',
      '........................................................',
      '........................................................',
      '........................................................',
      '...............................====.....................',
      '...............====.....................................',
      '........................................................',
      '........................................................',
      '........................................................',
      '.........................^....................^^........',
      '############........##########..........################',
      '############........##########..........################',
    ],
    objects: [
      { type: 'dash.crystal', x: 15, y: 12 },
      { type: 'phase.block', x: 31, y: 14, channel: 'A', w: 3 },
      { type: 'phase.block', x: 36, y: 13, channel: 'B', w: 3 },
      { type: 'phase.switch', x: 27, y: 14 },
      { type: 'coin', x: 16, y: 9 },
      { type: 'coin', x: 17, y: 9 },
      { type: 'coin', x: 32, y: 8 },
      { type: 'coin', x: 33, y: 8 },
      { type: 'enemy.walker', x: 22, y: 14 },
      { type: 'enemy.drone', x: 43, y: 11, dx: 4, dy: 0, speed: 95 },
      { type: 'goal', x: 52, y: 14 },
    ],
  };
}

const GLITCH_SYSTEM = `Design a valid 2D platformer level JSON for Decodify.
Return ONE JSON object only:
{
  "id": "ai-glitch",
  "world": 1,
  "name": string,
  "theme": "cyber" | "volcano" | "cave",
  "playerStart": { "x": number, "y": number },
  "legend": { "#": "solid", "=": "oneway", "^": "spike", "S": "spring" },
  "map": string[], // 56 cols x 17 rows, exact equal length
  "objects": [{ "type": "goal"|"coin"|"dash.crystal"|"enemy.walker"|"enemy.drone", "x": number, "y": number }],
  "hint": string
}
Rules: '.' is empty; row 15-16 mostly '#'; exactly one goal on solid floor; playerStart on empty tile.`;

export async function generateOrFallbackGlitchLevel(seed = 1): Promise<{
  level: LevelDef;
  fromAi: boolean;
}> {
  const aiLevel = await Promise.race([
    askJson<LevelDef>(
      `Create Glitch Sector #${seed}: 56x17 level with dash.crystal and enemy.drone.`,
      (v): v is LevelDef => validateLevel(v, 'ai-glitch').errors.length === 0,
      { system: GLITCH_SYSTEM },
    ),
    new Promise<null>((resolve) => setTimeout(() => resolve(null), 5000)),
  ]);

  if (aiLevel) {
    const clean: LevelDef = { ...aiLevel, id: 'ai-glitch', world: 1 };
    registerLevel(clean);
    return { level: clean, fromAi: true };
  }

  const fallback = buildFallbackGlitchLevel(seed);
  registerLevel(fallback);
  return { level: fallback, fromAi: false };
}