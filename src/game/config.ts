import type { GameConfig, Skin, Buff } from './types';

export const CONFIG: GameConfig = {
  GRAVITY: 0.6,
  JUMP_FORCE: -14,
  DOUBLE_JUMP_FORCE: -12,
  MOVE_SPEED: 5,
  DASH_SPEED: 15,
  DASH_DURATION: 8,
  DASH_COST: 25,
  STAMINA_REGEN: 0.4,
  MAX_STAMINA: 100,
  PLATFORM_MIN_WIDTH: 70,
  PLATFORM_MAX_WIDTH: 160,
  PLATFORM_GAP_MIN: 85,
  PLATFORM_GAP_MAX: 150,
  DIFFICULTY: {
    baseTrapChance: 0.04,
    trapChancePerFloor: 0.002,
    baseMovingPlatformChance: 0.08,
    movingPlatformPerFloor: 0.003,
    baseFragileChance: 0.06,
    fragilePerFloor: 0.002,
    baseBouncyChance: 0.05,
    collectibleChance: 0.35,
    minGapIncrease: 0.001,
  },
};

export const SKINS: Skin[] = [
  {
    id: 'default',
    name: '初始方块',
    color: '#00f5ff',
    glowColor: '#00f5ff',
    price: 0,
    description: '你的起点，简单而可靠。',
  },
  {
    id: 'flame',
    name: '烈焰之心',
    color: '#ff6b35',
    glowColor: '#ff2e93',
    price: 500,
    description: '燃烧着向上攀登的激情。',
  },
  {
    id: 'emerald',
    name: '翡翠之魂',
    color: '#6bcb77',
    glowColor: '#4ade80',
    price: 800,
    description: '自然之力与你同行。',
  },
  {
    id: 'royal',
    name: '皇家紫晶',
    color: '#a855f7',
    glowColor: '#c084fc',
    price: 1200,
    description: '王者般的攀登之路。',
  },
  {
    id: 'gold',
    name: '黄金传说',
    color: '#ffd93d',
    glowColor: '#fbbf24',
    price: 2500,
    description: '传说中的攀登者专属。',
  },
  {
    id: 'rainbow',
    name: '彩虹幻影',
    color: '#ec4899',
    glowColor: '#f472b6',
    price: 5000,
    description: '七彩光芒，照亮天空。',
  },
];

export const BUFFS: Buff[] = [
  {
    id: 'extra_stamina',
    name: '额外体力',
    description: '最大体力 +25',
    price: 300,
    icon: '⚡',
    effect: (player) => {
      player.maxStamina += 25;
      player.stamina = player.maxStamina;
    },
  },
  {
    id: 'start_dash',
    name: '开局冲刺',
    description: '开局冲刺冷却已就绪',
    price: 400,
    icon: '💨',
    effect: (player) => {
      player.dashCooldown = 0;
    },
  },
  {
    id: 'regen_boost',
    name: '快速恢复',
    description: '体力恢复速度 +50%',
    price: 600,
    icon: '❤️',
    effect: () => {},
  },
  {
    id: 'jump_boost',
    name: '弹跳强化',
    description: '跳跃高度 +10%',
    price: 800,
    icon: '🦘',
    effect: () => {},
  },
];

export function getSkin(id: string): Skin {
  return SKINS.find((s) => s.id === id) || SKINS[0];
}

export function getBuff(id: string): Buff | undefined {
  return BUFFS.find((b) => b.id === id);
}
