export type PlatformType = 'normal' | 'moving' | 'fragile' | 'bouncy';

export interface Platform {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: PlatformType;
  moveRange?: { start: number; end: number; speed: number; axis: 'x' | 'y'; current: number; dir: 1 | -1 };
  durability?: number;
  touched?: boolean;
}

export type TrapType = 'spike' | 'moving';

export interface Trap {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: TrapType;
  moveRange?: { start: number; end: number; speed: number; axis: 'x' | 'y'; current: number; dir: 1 | -1 };
}

export type CollectibleType = 'coin' | 'energy' | 'stamina';

export interface Collectible {
  id: string;
  x: number;
  y: number;
  type: CollectibleType;
  value: number;
  collected: boolean;
  bobOffset: number;
}

export interface Player {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  isJumping: boolean;
  canDoubleJump: boolean;
  stamina: number;
  maxStamina: number;
  dashCooldown: number;
  isDashing: boolean;
  dashTimer: number;
  facing: 1 | -1;
  squashStretch: number;
  invulnerable: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export interface LeaderboardEntry {
  id: string;
  score: number;
  floor: number;
  coins: number;
  date: string;
  isDaily: boolean;
  seed?: number;
}

export interface Skin {
  id: string;
  name: string;
  color: string;
  glowColor: string;
  price: number;
  description: string;
}

export interface Buff {
  id: string;
  name: string;
  description: string;
  price: number;
  icon: string;
  effect: (player: Player) => void;
}

export interface MetaProgress {
  coins: number;
  unlockedSkins: string[];
  equippedSkin: string;
  unlockedBuffs: string[];
  selectedBuffs: string[];
  highScore: number;
  dailyBestScore: number;
  totalFloors: number;
  playCount: number;
}

export interface GameState {
  player: Player;
  platforms: Platform[];
  traps: Trap[];
  collectibles: Collectible[];
  particles: Particle[];
  cameraY: number;
  floor: number;
  score: number;
  coins: number;
  gameOver: boolean;
  paused: boolean;
  highestY: number;
  screenShake: number;
  worldWidth: number;
  worldHeight: number;
}

export interface GameConfig {
  GRAVITY: number;
  JUMP_FORCE: number;
  DOUBLE_JUMP_FORCE: number;
  MOVE_SPEED: number;
  DASH_SPEED: number;
  DASH_DURATION: number;
  DASH_COST: number;
  STAMINA_REGEN: number;
  MAX_STAMINA: number;
  PLATFORM_MIN_WIDTH: number;
  PLATFORM_MAX_WIDTH: number;
  PLATFORM_GAP_MIN: number;
  PLATFORM_GAP_MAX: number;
  DIFFICULTY: {
    baseTrapChance: number;
    trapChancePerFloor: number;
    baseMovingPlatformChance: number;
    movingPlatformPerFloor: number;
    baseFragileChance: number;
    fragilePerFloor: number;
    baseBouncyChance: number;
    collectibleChance: number;
    minGapIncrease: number;
  };
}
