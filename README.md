# Decodify

An upgraded, high-juice 2D Cyber-Kinetic platformer built on Phaser 3, TypeScript, and Vite for the **Decode December: Online Preliminary Hackathon**.

## Live Demo

Play it in your browser: **https://decodify-starter-ten-ivory.vercel.app/**

> The hosted build runs in AI offline-fallback mode unless an AI key is configured on the server (see [AI Features & Offline Fallback Behavior](#ai-features--offline-fallback-behavior)).

## Quick Start

```bash
npm install
npm run dev
```

> Windows PowerShell: use `npm.cmd install`, `npm.cmd run dev`, and `npm.cmd run check` if script execution is restricted.

Press **Enter** twice to jump from the Title screen into Level Select, or press **U** on Level Select to immediately unlock all stages for testing and judging.

## Added & Reworked Levels

All five stages feature progressive difficulty, distinct visual themes, and newly engineered mechanics:

| Level | Name | Theme | Highlights |
| --- | --- | --- | --- |
| 1-1 | First Leap+ | meadow | Reworked intro with Turbo Boost Pad, Crumble Bridge, Energy Shield, Slamming Crusher, Updraft Vent, Laser Gate, and Key-Card Vault. |
| 1-2 | The Toolkit+ | dusk | Springs, Moving Platforms, Warp Portal, Phase-Shift Gate, Patrol Drone, Hopper, Crusher, and Key-Card Vault. |
| 1-3 | Neon Velocity | cyber | Fast-paced Air-Dash & Dash Crystal chains, Crumble Bridges, Spinning Saws, alternating Laser Gates, Updraft secret path, and Warp Portal. |
| 1-4 | Phase Shift Vault | cave | Polarity puzzle-platforming with Cyan/Magenta Phase Blocks & Orbs, vertical Saws, Updraft climb, Hoppers, Drones, and Locked Vault. |
| 1-5 | Core Overload | volcano | High-difficulty finale combining chained Dash Crystals, Crumble Bridges, Crushers, dual Lasers, Boost Pads, Phase Switches, Portals, and Checkpoints. |
| ai-glitch | AI Glitch Sector | cyber / volcano / dusk | Runtime-generated bonus stage triggered via **G** (or the Level Select button), validated with `validateLevel()` before launch. |

## Custom Mechanics & Entities

- **Kinetic Air-Dash** (`src/entities/Player.ts`): 8-directional / horizontal burst with brief invulnerability, afterimage trails, dust particles, and dash-break capability against Walkers and Drones.
- **Dash-Refill Crystals** (`src/entities/DashCrystal.ts`): Mid-air crystals that immediately reset the Air-Dash cooldown and award +25 bonus points.
- **Phase-Shift System** (`src/entities/PhaseBlock.ts`, `src/entities/PhaseSwitch.ts`): Press **E/C** or touch a Phase Orb to toggle solid/ghost polarity between Phase A (Cyan) and Phase B (Magenta) platforms.
- **Energy Shield** (`src/entities/ShieldPickup.ts`): Grants a pulsing energy aura that absorbs 1 hazard or enemy hit instead of losing a life.
- **Key-Card & Locked Vault Gate** (`src/entities/KeyPickup.ts`, `src/entities/LockedDoor.ts`): Collect the Golden Key-Card on high/secret routes to unlock the Vault Gate guarding the Goal.

### Dynamic Obstacles & Zones

- `hazard.crusher` (`CrusherBlock.ts`): Proximity-triggered overhead block that telegraphs red, slams down with camera shake, and rises back up.
- `hazard.saw` (`SawBlade.ts`): Spinning metallic blades patrolling horizontal or vertical tracks.
- `hazard.laser` (`LaserGate.ts`): Cycling laser barriers with a safe off-phase, amber warning telegraph, and active beam.
- `platform.crumble` (`CrumblePlatform.ts`): Breakaway amber bridges that shake and collapse 0.54s after landing, then reform after 2.4s.
- `zone.updraft` (`UpdraftZone.ts`): Rising anti-gravity wind columns for vertical traversal and secret ledges.
- `pad.boost` (`BoostPad.ts`): High-speed directional floor accelerators.
- `portal.warp` (`WarpPortal.ts`): Paired teleporters with cooldown protection.
- `enemy.drone` (`Drone.ts`) & `enemy.hopper` (`Hopper.ts`): Aerial patrol drones and leaping cyber-hoppers.
- `checkpoint` (`Checkpoint.ts`): Mid-level respawn beacons preserving checkpoint state across deaths.

### Audio, UI & Visual Polish

- Procedural Web Audio API retro synthesizer (`src/audio/SoundEngine.ts`) covering jump, dash, land, coin, crystal, phase flip, spring, stomp, hurt, die, checkpoint, and win SFX with persistent mute (**M**).
- Upgraded `HudScene` with live speedrun timer, Dash Ready badge, Phase A/B indicator, SFX mute toggle, and floating score popups.
- Responsive 3-column grid `LevelSelectScene` with theme accents and a one-click AI Glitch Stage launcher.

## Controls

| Key(s) | Action |
| --- | --- |
| ArrowLeft / ArrowRight or A / D | Move left / right |
| Space / Z / W / ArrowUp | Jump (variable height, coyote time, jump buffer) |
| ArrowDown or S | Drop through one-way platforms (while grounded) / aim dash |
| Shift / K / X | Kinetic Air-Dash (directional) |
| E / C | Flip Phase-Shift (Phase A ↔ Phase B) |
| M | Mute / Unmute procedural SFX |
| G | Generate & launch AI Glitch Stage (on Level Select or in-game) |
| R | Restart current level (clears checkpoint) |
| Esc / P | Pause / Resume (Q in Pause to quit to Level Select) |
| ~ / ` | Toggle live physics & dash tuning panel |
| U | (Judge Shortcut) Unlock all levels on Level Select |

## AI Features & Offline Fallback Behavior

AI integration lives in `src/ai/AiDirector.ts`, built on top of `src/ai/client.ts` (`ask`, `askLines`, `askJson`):

- **Dynamic NPC Dialogue:** Fetches level-aware dialogue lines asynchronously on level entry and applies them via `Npc.setLines()`.
- **Adaptive AI Tactical Coach:** After 2+ deaths on a stage, asynchronously requests a concise, context-aware hint tailored to the current level and coins collected.
- **AI Glitch Stage Generator (G):** Calls `askJson()` with strict level JSON schema rules and validates responses with `validateLevel()` before registering via `registerLevel()`.

### Mandatory Offline Fallback

All AI calls are non-blocking (never awaited inside the frame loop) and guarded with a 4.5s–5s timeout race plus error handling.

When running without `.env.local` or with the AI server offline:

- NPCs seamlessly keep their authored level dialogue.
- The Adaptive Coach immediately returns deterministic stage-specific hints (`getFallbackHint`).
- Pressing **G** cleanly falls back to `buildFallbackGlitchLevel()` (pre-validated by `validateLevel()`) with zero hangs or crashes.

## Verification & Scripts

```bash
npm run validate   # Validate all level JSON maps, spawns, legends, and goals
npm run typecheck  # Strict TypeScript check (tsc --noEmit)
npm run test       # Run Vitest unit tests (including level & AI fallback tests)
npm run build      # Bundle production build into dist/
npm run check      # Full submission gate (identity, secret scan, validate, typecheck, test, build)
```

## Asset Credits

- **Sprites, Tiles & Backgrounds:** 100% procedurally generated in-engine via HTML5 Canvas (`src/core/textures.ts`, `src/core/background.ts`).
- **Audio & SFX:** 100% procedurally synthesized in-engine via Web Audio API (`src/audio/SoundEngine.ts`).
- **Engine & Tooling:** Phaser 3, TypeScript, Vite, and Vitest.
