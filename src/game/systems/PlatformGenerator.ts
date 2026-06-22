import type { Platform, Trap, Collectible } from '../types';
import { PRNG } from '@/utils/prng';
import { generateId } from '@/utils/math';
import { DifficultyScaler } from './DifficultyScaler';

export class PlatformGenerator {
  private prng: PRNG;
  private worldWidth: number;
  private lastPlatformY: number;
  private lastPlatformX: number;

  constructor(seed: number, worldWidth: number) {
    this.prng = new PRNG(seed);
    this.worldWidth = worldWidth;
    this.lastPlatformY = 0;
    this.lastPlatformX = worldWidth / 2;
  }

  reset(): void {
    this.lastPlatformY = 0;
    this.lastPlatformX = this.worldWidth / 2;
  }

  setSeed(seed: number): void {
    this.prng = new PRNG(seed);
  }

  generateInitialPlatforms(count: number, startY: number): Platform[] {
    const platforms: Platform[] = [];
    this.lastPlatformY = startY;
    this.lastPlatformX = this.worldWidth / 2;

    platforms.push({
      id: generateId(),
      x: this.worldWidth / 2 - 100,
      y: startY,
      width: 200,
      height: 20,
      type: 'normal',
    });

    for (let i = 0; i < count; i++) {
      platforms.push(this.generateNextPlatform(i + 1));
    }

    return platforms;
  }

  generateNextPlatform(floor: number): Platform {
    const gapRange = DifficultyScaler.getGapRange(floor);
    const widthRange = DifficultyScaler.getWidthRange(floor);
    const gap = this.prng.range(gapRange.min, gapRange.max);
    const width = this.prng.range(widthRange.min, widthRange.max);

    this.lastPlatformY -= gap;

    const maxOffset = Math.min(150 + floor * 2, this.worldWidth * 0.4);
    const minX = Math.max(20, this.lastPlatformX - maxOffset);
    const maxX = Math.min(this.worldWidth - width - 20, this.lastPlatformX + maxOffset);
    let x = this.prng.range(minX, maxX);

    if (x < 20) x = 20;
    if (x + width > this.worldWidth - 20) x = this.worldWidth - width - 20;

    this.lastPlatformX = x + width / 2;

    let type: Platform['type'] = 'normal';
    const roll = this.prng.next();
    const movingChance = DifficultyScaler.getMovingPlatformChance(floor);
    const fragileChance = DifficultyScaler.getFragileChance(floor);
    const bouncyChance = DifficultyScaler.getBouncyChance(floor);

    if (roll < movingChance) {
      type = 'moving';
    } else if (roll < movingChance + fragileChance) {
      type = 'fragile';
    } else if (roll < movingChance + fragileChance + bouncyChance) {
      type = 'bouncy';
    }

    const platform: Platform = {
      id: generateId(),
      x,
      y: this.lastPlatformY,
      width,
      height: 20,
      type,
    };

    if (type === 'moving') {
      const axis = this.prng.chance(0.7) ? 'x' : 'y';
      const range = this.prng.range(40, 100);
      const speed = this.prng.range(0.8, 2 + floor * 0.02);
      if (axis === 'x') {
        platform.moveRange = {
          start: Math.max(20, x - range),
          end: Math.min(this.worldWidth - width - 20, x + range),
          speed,
          axis: 'x',
          current: x,
          dir: this.prng.chance(0.5) ? 1 : -1,
        };
      } else {
        platform.moveRange = {
          start: this.lastPlatformY - range,
          end: this.lastPlatformY + range,
          speed,
          axis: 'y',
          current: this.lastPlatformY,
          dir: this.prng.chance(0.5) ? 1 : -1,
        };
      }
    }

    if (type === 'fragile') {
      platform.durability = 2;
    }

    return platform;
  }

  generateTrap(platform: Platform, floor: number): Trap | null {
    if (!this.prng.chance(DifficultyScaler.getTrapChance(floor))) return null;
    if (platform.type !== 'normal') return null;

    const trapWidth = Math.min(platform.width - 30, 40);
    const trapX = platform.x + this.prng.range(15, platform.width - trapWidth - 15);

    const trap: Trap = {
      id: generateId(),
      x: trapX,
      y: platform.y - 16,
      width: trapWidth,
      height: 16,
      type: 'spike',
    };

    return trap;
  }

  generateCollectible(platform: Platform, floor: number): Collectible | null {
    if (!this.prng.chance(DifficultyScaler.getCollectibleChance(floor))) return null;

    const typeRoll = this.prng.next();
    let type: Collectible['type'];
    let value: number;

    if (typeRoll < 0.7) {
      type = 'coin';
      value = Math.max(1, Math.floor(this.prng.range(1, 5 + floor * 0.1)));
    } else if (typeRoll < 0.85) {
      type = 'stamina';
      value = 30;
    } else {
      type = 'energy';
      value = 50;
    }

    const x = platform.x + platform.width / 2 - 10;
    const y = platform.y - this.prng.range(40, 80);

    return {
      id: generateId(),
      x,
      y,
      type,
      value,
      collected: false,
      bobOffset: this.prng.range(0, Math.PI * 2),
    };
  }

  updateMovingPlatforms(platforms: Platform[]): void {
    for (const p of platforms) {
      if (p.type === 'moving' && p.moveRange) {
        const mr = p.moveRange;
        mr.current += mr.speed * mr.dir;
        if (mr.current <= mr.start) {
          mr.current = mr.start;
          mr.dir = 1;
        } else if (mr.current >= mr.end) {
          mr.current = mr.end;
          mr.dir = -1;
        }
        if (mr.axis === 'x') {
          p.x = mr.current;
        } else {
          p.y = mr.current;
        }
      }
    }
  }
}
