import { registerEntity } from '@/core/Registry';
import { BoostPad } from '@/entities/BoostPad';
import { Checkpoint } from '@/entities/Checkpoint';
import { CrumblePlatform } from '@/entities/CrumblePlatform';
import { CrusherBlock } from '@/entities/CrusherBlock';
import { DashCrystal } from '@/entities/DashCrystal';
import { Drone } from '@/entities/enemies/Drone';
import { Hopper } from '@/entities/enemies/Hopper';
import { KeyPickup } from '@/entities/KeyPickup';
import { LaserGate } from '@/entities/LaserGate';
import { LockedDoor } from '@/entities/LockedDoor';
import { PhaseBlock, type PhaseChannel } from '@/entities/PhaseBlock';
import { PhaseSwitch } from '@/entities/PhaseSwitch';
import { SawBlade } from '@/entities/SawBlade';
import { ShieldPickup } from '@/entities/ShieldPickup';
import { UpdraftZone } from '@/entities/UpdraftZone';
import { WarpPortal } from '@/entities/WarpPortal';

let registered = false;

export function registerCustomEntities(): void {
  if (registered) return;
  registered = true;

  registerEntity('dash.crystal', (scene, spec) => new DashCrystal(scene, spec.x, spec.y));
  registerEntity('pickup.shield', (scene, spec) => new ShieldPickup(scene, spec.x, spec.y));
  registerEntity('pickup.key', (scene, spec) => new KeyPickup(scene, spec.x, spec.y));
  registerEntity('door.locked', (scene, spec) => new LockedDoor(scene, spec.x, spec.y));
  registerEntity('pad.boost', (scene, spec) => {
    const dir = typeof spec.dir === 'number' ? spec.dir : 1;
    return new BoostPad(scene, spec.x, spec.y, dir);
  });
  registerEntity('hazard.crusher', (scene, spec) => {
    const dropTiles = typeof spec.dropTiles === 'number' ? spec.dropTiles : 3;
    return new CrusherBlock(scene, spec.x, spec.y, dropTiles);
  });
  registerEntity('phase.switch', (scene, spec) => new PhaseSwitch(scene, spec.x, spec.y));
  registerEntity('phase.block', (scene, spec) => {
    const ch: PhaseChannel = spec.channel === 'B' ? 'B' : 'A';
    const w = typeof spec.w === 'number' ? spec.w : 1;
    return new PhaseBlock(scene, spec.x, spec.y, ch, w);
  });
  registerEntity('checkpoint', (scene, spec) => new Checkpoint(scene, spec.x, spec.y));
  registerEntity('portal.warp', (scene, spec) => {
    const toX = typeof spec.toX === 'number' ? spec.toX : 2;
    const toY = typeof spec.toY === 'number' ? spec.toY : 10;
    return new WarpPortal(scene, spec.x, spec.y, toX, toY);
  });
  registerEntity('enemy.hopper', (scene, spec) => new Hopper(scene, spec.x, spec.y));
  registerEntity(
    'enemy.drone',
    (scene, spec) =>
      new Drone(scene, spec.x, spec.y, {
        dx: typeof spec.dx === 'number' ? spec.dx : 4,
        dy: typeof spec.dy === 'number' ? spec.dy : 0,
        speed: typeof spec.speed === 'number' ? spec.speed : 90,
      }),
  );
  registerEntity(
    'hazard.saw',
    (scene, spec) =>
      new SawBlade(scene, spec.x, spec.y, {
        dx: typeof spec.dx === 'number' ? spec.dx : 4,
        dy: typeof spec.dy === 'number' ? spec.dy : 0,
        speed: typeof spec.speed === 'number' ? spec.speed : 100,
      }),
  );
  registerEntity(
    'hazard.laser',
    (scene, spec) =>
      new LaserGate(scene, spec.x, spec.y, {
        heightTiles: typeof spec.heightTiles === 'number' ? spec.heightTiles : 3,
        periodMs: typeof spec.periodMs === 'number' ? spec.periodMs : 2800,
        offsetMs: typeof spec.offsetMs === 'number' ? spec.offsetMs : 0,
      }),
  );
  registerEntity('platform.crumble', (scene, spec) => {
    const w = typeof spec.w === 'number' ? spec.w : 2;
    return new CrumblePlatform(scene, spec.x, spec.y, w);
  });
  registerEntity('zone.updraft', (scene, spec) => {
    const h = typeof spec.heightTiles === 'number' ? spec.heightTiles : 6;
    return new UpdraftZone(scene, spec.x, spec.y, h);
  });
}