## 1. 架构设计

```mermaid
flowchart TD
    subgraph "前端层 (React 18 + TypeScript)"
        A["UI 层 (React 组件)"]
        B["游戏引擎层 (Canvas 2D)"]
        C["状态管理层 (Zustand)"]
        D["工具/系统层"]
    end
    subgraph "数据层"
        E["LocalStorage (存档/排行榜)"]
    end
    A --> C
    B --> C
    C --> D
    D --> E
```

## 2. 技术描述
- **前端框架**：React@18 + TypeScript + Vite
- **样式方案**：TailwindCSS@3
- **状态管理**：Zustand
- **渲染引擎**：HTML5 Canvas 2D（纯自研轻量引擎）
- **数据持久化**：LocalStorage
- **无后端**：纯前端单页应用

## 3. 路由定义

| 路由 | 用途 |
|-----|------|
| / | 主菜单页面 |
| /play | 游戏场景页面（普通模式） |
| /daily | 游戏场景页面（每日挑战模式） |
| /leaderboard | 本地排行榜页面 |
| /shop | 商店/收集页面 |

## 4. 核心模块划分

### 4.1 目录结构
```
src/
├── components/          # React UI 组件
│   ├── MainMenu/        # 主菜单
│   ├── GameHUD/         # 游戏内 HUD
│   ├── GameOver/        # 结算界面
│   ├── Leaderboard/     # 排行榜
│   └── Shop/            # 商店
├── game/                # 游戏核心逻辑（非 React）
│   ├── engine/          # 游戏引擎
│   │   ├── GameLoop.ts  # 主循环
│   │   ├── Renderer.ts  # Canvas 渲染器
│   │   └── Input.ts     # 输入管理
│   ├── entities/        # 游戏实体
│   │   ├── Player.ts    # 玩家角色
│   │   ├── Platform.ts  # 平台
│   │   ├── Trap.ts      # 陷阱
│   │   └── Collectible.ts # 收集品
│   ├── systems/         # 游戏系统
│   │   ├── PlatformGenerator.ts  # 程序化平台生成
│   │   ├── DifficultyScaler.ts   # 难度曲线
│   │   ├── SeedGenerator.ts      # 每日 seed
│   │   └── ParticleSystem.ts     # 粒子特效
│   └── types/           # 类型定义
├── store/               # Zustand stores
│   ├── gameStore.ts     # 游戏状态
│   └── metaStore.ts     # meta 进度（皮肤、货币）
├── utils/               # 工具函数
│   ├── storage.ts       # LocalStorage 封装
│   ├── prng.ts          # 伪随机数生成器
│   └── math.ts          # 数学工具
├── pages/               # 路由页面
│   ├── Home.tsx
│   ├── Play.tsx
│   ├── Daily.tsx
│   ├── Leaderboard.tsx
│   └── Shop.tsx
└── App.tsx
```

### 4.2 核心数据模型

```typescript
// 玩家状态
interface Player {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  isJumping: boolean;
  canDoubleJump: boolean;
  stamina: number;      // 体力 0-100
  maxStamina: number;
  dashCooldown: number;
  isDashing: boolean;
  facing: 1 | -1;
  skinId: string;
}

// 平台类型
type PlatformType = 'normal' | 'moving' | 'fragile' | 'bouncy';
interface Platform {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: PlatformType;
  moveRange?: { start: number; end: number; speed: number; axis: 'x' | 'y' };
  durability?: number;  // 易碎平台剩余耐久
}

// 陷阱类型
type TrapType = 'spike' | 'moving' | 'disappearing';
interface Trap {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: TrapType;
}

// 收集品类型
type CollectibleType = 'coin' | 'energy' | 'stamina';
interface Collectible {
  id: string;
  x: number;
  y: number;
  type: CollectibleType;
  value: number;
}

// 排行榜记录
interface LeaderboardEntry {
  id: string;
  score: number;
  floor: number;
  coins: number;
  date: string;
  isDaily: boolean;
  seed?: number;
}

// Meta 进度
interface MetaProgress {
  coins: number;              // 总金币
  unlockedSkins: string[];
  equippedSkin: string;
  unlockedBuffs: string[];    // 起始增益ID
  selectedBuffs: string[];    // 当前选择的增益(最多1-2个)
  highScore: number;
  dailyBestScore: number;
}
```

### 4.3 游戏参数配置

```typescript
// 物理参数
const GRAVITY = 0.6;
const JUMP_FORCE = -14;
const DOUBLE_JUMP_FORCE = -12;
const MOVE_SPEED = 5;
const DASH_SPEED = 15;
const DASH_DURATION = 8;      // 帧数
const DASH_COST = 25;         // 体力消耗
const STAMINA_REGEN = 0.3;    // 每帧回复
const MAX_STAMINA = 100;

// 生成参数
const PLATFORM_MIN_WIDTH = 60;
const PLATFORM_MAX_WIDTH = 160;
const PLATFORM_GAP_MIN = 80;   // 垂直间距
const PLATFORM_GAP_MAX = 150;

// 难度曲线
const DIFFICULTY = {
  baseTrapChance: 0.05,        // 每层陷阱概率
  trapChancePerFloor: 0.002,   // 每层递增
  baseMovingPlatformChance: 0.1,
  movingPlatformPerFloor: 0.003,
  baseFragileChance: 0.08,
  fragilePerFloor: 0.002,
  collectibleChance: 0.3,
  minGapIncrease: 0.15,        // 每层间距增加百分比
};
```
