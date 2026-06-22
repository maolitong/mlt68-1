import { CONFIG } from '../config';

export class DifficultyScaler {
  static getTrapChance(floor: number): number {
    const d = CONFIG.DIFFICULTY;
    return Math.min(0.35, d.baseTrapChance + d.trapChancePerFloor * floor);
  }

  static getMovingPlatformChance(floor: number): number {
    const d = CONFIG.DIFFICULTY;
    return Math.min(0.4, d.baseMovingPlatformChance + d.movingPlatformPerFloor * floor);
  }

  static getFragileChance(floor: number): number {
    const d = CONFIG.DIFFICULTY;
    return Math.min(0.3, d.baseFragileChance + d.fragilePerFloor * floor);
  }

  static getBouncyChance(floor: number): number {
    return CONFIG.DIFFICULTY.baseBouncyChance;
  }

  static getCollectibleChance(floor: number): number {
    return CONFIG.DIFFICULTY.collectibleChance;
  }

  static getGapRange(floor: number): { min: number; max: number } {
    const increase = 1 + Math.min(0.6, floor * CONFIG.DIFFICULTY.minGapIncrease);
    return {
      min: CONFIG.PLATFORM_GAP_MIN * increase,
      max: CONFIG.PLATFORM_GAP_MAX * increase,
    };
  }

  static getWidthRange(floor: number): { min: number; max: number } {
    const shrink = Math.max(0.6, 1 - floor * 0.002);
    return {
      min: CONFIG.PLATFORM_MIN_WIDTH * shrink,
      max: CONFIG.PLATFORM_MAX_WIDTH * shrink,
    };
  }

  static getScoreMultiplier(floor: number): number {
    return 1 + floor * 0.1;
  }
}
