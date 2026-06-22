import type { GameState, Player, Platform, Trap, Collectible } from '../types';
import { CONFIG, getBuff } from '../config';
import { InputManager, type InputState } from './Input';
import { Renderer } from './Renderer';
import { PlatformGenerator } from '../systems/PlatformGenerator';
import { ParticleSystem } from '../systems/ParticleSystem';
import { DifficultyScaler } from '../systems/DifficultyScaler';
import { clamp, rectIntersect, generateId } from '@/utils/math';
import { generateDailySeed, generateRandomSeed } from '@/utils/prng';
import { getSkin } from '../config';

export interface GameCallbacks {
  onScoreUpdate: (score: number, floor: number, coins: number) => void;
  onStaminaUpdate: (stamina: number, maxStamina: number) => void;
  onDashCooldown: (cooldown: number) => void;
  onGameOver: (score: number, floor: number, coins: number, isDaily: boolean, seed: number) => void;
  onPause: (paused: boolean) => void;
}

export class Game {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private state: GameState;
  private input: InputManager;
  private renderer: Renderer;
  private generator: PlatformGenerator;
  private particles: ParticleSystem;
  private callbacks: GameCallbacks;
  private animationId: number | null = null;
  private lastTime: number = 0;
  private isDaily: boolean;
  private seed: number;
  private buffIds: string[];
  private skinId: string;
  private rafBound: (time: number) => void;
  private destroyed: boolean = false;

  constructor(
    canvas: HTMLCanvasElement,
    callbacks: GameCallbacks,
    options: { isDaily?: boolean; seed?: number; buffIds?: string[]; skinId?: string } = {}
  ) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas context not available');
    this.ctx = ctx;

    this.callbacks = callbacks;
    this.isDaily = options.isDaily ?? false;
    this.seed = options.isDaily
      ? generateDailySeed()
      : options.seed ?? generateRandomSeed();
    this.buffIds = options.buffIds ?? [];
    this.skinId = options.skinId ?? 'default';

    this.state = this.createInitialState(canvas.width, canvas.height);
    this.input = new InputManager();
    this.renderer = new Renderer(this.ctx, canvas.width, canvas.height, this.skinId);
    this.generator = new PlatformGenerator(this.seed, canvas.width);
    this.particles = new ParticleSystem();

    this.initWorld();
    this.applyBuffs();

    this.rafBound = this.loop.bind(this);
    this.animationId = requestAnimationFrame(this.rafBound);
  }

  private createInitialState(width: number, height: number): GameState {
    return {
      player: this.createPlayer(width / 2 - 15, 0),
      platforms: [],
      traps: [],
      collectibles: [],
      particles: [],
      cameraY: 0,
      floor: 0,
      score: 0,
      coins: 0,
      gameOver: false,
      paused: false,
      highestY: 0,
      screenShake: 0,
      worldWidth: width,
      worldHeight: height,
    };
  }

  private createPlayer(x: number, y: number): Player {
    return {
      x,
      y,
      vx: 0,
      vy: 0,
      width: 30,
      height: 30,
      isJumping: false,
      canDoubleJump: true,
      stamina: CONFIG.MAX_STAMINA,
      maxStamina: CONFIG.MAX_STAMINA,
      dashCooldown: 60,
      isDashing: false,
      dashTimer: 0,
      facing: 1,
      squashStretch: 0,
      invulnerable: 0,
    };
  }

  private applyBuffs(): void {
    for (const buffId of this.buffIds) {
      const buff = getBuff(buffId);
      if (buff) {
        buff.effect(this.state.player);
      }
    }
  }

  private initWorld(): void {
    const startY = this.canvas.height * 0.6;
    this.state.player.y = startY - this.state.player.height;
    this.state.highestY = this.state.player.y;

    const platforms = this.generator.generateInitialPlatforms(15, startY);
    this.state.platforms = platforms;

    for (let i = 1; i < platforms.length; i++) {
      const trap = this.generator.generateTrap(platforms[i], i);
      if (trap) this.state.traps.push(trap);

      const collectible = this.generator.generateCollectible(platforms[i], i);
      if (collectible) this.state.collectibles.push(collectible);
    }
  }

  resize(width: number, height: number): void {
    this.canvas.width = width;
    this.canvas.height = height;
    this.state.worldWidth = width;
    this.state.worldHeight = height;
    this.renderer.resize(width, height);
  }

  private loop(time: number): void {
    if (this.destroyed) return;
    const dt = Math.min((time - this.lastTime) / 16.67, 2);
    this.lastTime = time;

    if (!this.state.paused && !this.state.gameOver) {
      this.update(dt);
    }
    this.render();

    this.animationId = requestAnimationFrame(this.rafBound);
  }

  private update(dt: number): void {
    const input = this.input.update();

    if (input.pausePressed) {
      this.togglePause();
    }

    this.updatePlayer(input, dt);
    this.generator.updateMovingPlatforms(this.state.platforms);
    this.updateParticles();
    this.updateCamera();
    this.generateNewContent();
    this.cleanup();
    this.updateScore();

    if (this.state.screenShake > 0) {
      this.state.screenShake = Math.max(0, this.state.screenShake - 0.3);
    }

    this.callbacks.onScoreUpdate(this.state.score, this.state.floor, this.state.coins);
    this.callbacks.onStaminaUpdate(this.state.player.stamina, this.state.player.maxStamina);
    this.callbacks.onDashCooldown(Math.max(0, this.state.player.dashCooldown) / 60);
  }

  private updatePlayer(input: InputState, dt: number): void {
    const p = this.state.player;
    const regenMult = this.buffIds.includes('regen_boost') ? 1.5 : 1;
    const jumpMult = this.buffIds.includes('jump_boost') ? 1.1 : 1;

    if (p.invulnerable > 0) p.invulnerable -= 0.016;
    if (p.dashCooldown > 0) p.dashCooldown -= dt;
    if (p.squashStretch > 0) p.squashStretch = Math.max(0, p.squashStretch - 0.08);

    if (p.isDashing) {
      p.dashTimer -= dt;
      if (p.dashTimer <= 0) {
        p.isDashing = false;
        p.vx = p.facing * CONFIG.MOVE_SPEED * 0.5;
      } else {
        this.particles.emitTrail(p.x + p.width / 2, p.y + p.height / 2, getSkin(this.skinId).glowColor);
      }
    } else {
      if (input.left) {
        p.vx = -CONFIG.MOVE_SPEED;
        p.facing = -1;
      } else if (input.right) {
        p.vx = CONFIG.MOVE_SPEED;
        p.facing = 1;
      } else {
        p.vx *= 0.85;
      }

      if (input.jumpPressed) {
        if (!p.isJumping) {
          p.vy = CONFIG.JUMP_FORCE * jumpMult;
          p.isJumping = true;
          p.canDoubleJump = true;
          p.squashStretch = 1;
          this.particles.emitJumpDust(p.x + p.width / 2, p.y + p.height, '#ffffff');
        } else if (p.canDoubleJump && p.stamina >= 15) {
          p.vy = CONFIG.DOUBLE_JUMP_FORCE * jumpMult;
          p.canDoubleJump = false;
          p.stamina -= 15;
          p.squashStretch = 1;
          this.particles.emit(p.x + p.width / 2, p.y + p.height, 12, getSkin(this.skinId).glowColor);
        }
      }

      if (input.dashPressed && p.dashCooldown <= 0 && p.stamina >= CONFIG.DASH_COST) {
        p.isDashing = true;
        p.dashTimer = CONFIG.DASH_DURATION;
        p.dashCooldown = 90;
        p.stamina -= CONFIG.DASH_COST;
        p.vy = 0;
        p.vx = p.facing * CONFIG.DASH_SPEED;
        this.particles.emit(p.x + p.width / 2, p.y + p.height / 2, 15, getSkin(this.skinId).glowColor);
      }
    }

    if (!p.isDashing) {
      p.vy += CONFIG.GRAVITY * dt;
    }
    p.vy = clamp(p.vy, -25, 20);

    p.x += p.vx * dt;
    p.y += p.vy * dt;

    if (p.x < 0) p.x = 0;
    if (p.x + p.width > this.state.worldWidth) p.x = this.state.worldWidth - p.width;

    this.handlePlatformCollisions();
    this.handleTrapCollisions();
    this.handleCollectibleCollisions();

    if (!p.isDashing && p.stamina < p.maxStamina) {
      p.stamina = Math.min(p.maxStamina, p.stamina + CONFIG.STAMINA_REGEN * regenMult * dt);
    }

    if (p.y > this.state.cameraY + this.state.worldHeight + 100) {
      this.gameOver();
    }
  }

  private handlePlatformCollisions(): void {
    const p = this.state.player;
    if (p.vy <= 0) return;

    for (const platform of this.state.platforms) {
      const playerBottom = p.y + p.height;
      const prevBottom = playerBottom - p.vy;

      if (
        p.x + p.width > platform.x &&
        p.x < platform.x + platform.width &&
        prevBottom <= platform.y &&
        playerBottom >= platform.y
      ) {
        p.y = platform.y - p.height;
        p.vy = 0;
        p.isJumping = false;
        p.canDoubleJump = true;
        p.squashStretch = -0.5;

        if (platform.type === 'bouncy') {
          p.vy = CONFIG.JUMP_FORCE * 1.4;
          p.isJumping = true;
          p.canDoubleJump = true;
          this.particles.emit(p.x + p.width / 2, p.y + p.height, 15, '#34d399');
        }

        if (platform.type === 'fragile' && platform.durability !== undefined) {
          platform.durability -= 1;
          if (platform.durability <= 0) {
            this.particles.emit(platform.x + platform.width / 2, platform.y, 20, '#f59e0b');
            this.state.platforms = this.state.platforms.filter((pl) => pl.id !== platform.id);
          }
        }

        if (platform.type === 'moving' && platform.moveRange?.axis === 'x') {
          p.x += platform.moveRange.speed * platform.moveRange.dir;
        }

        break;
      }
    }
  }

  private handleTrapCollisions(): void {
    const p = this.state.player;
    if (p.invulnerable > 0) return;

    for (const trap of this.state.traps) {
      if (rectIntersect(p, trap)) {
        this.hitPlayer();
        return;
      }
    }
  }

  private hitPlayer(): void {
    const p = this.state.player;
    p.invulnerable = 1.5;
    p.vy = CONFIG.JUMP_FORCE * 0.8;
    p.stamina = Math.max(0, p.stamina - 40);
    this.state.screenShake = 8;
    this.particles.emit(p.x + p.width / 2, p.y + p.height / 2, 25, '#ff2e93');

    if (p.stamina <= 0) {
      this.gameOver();
    }
  }

  private handleCollectibleCollisions(): void {
    const p = this.state.player;

    for (const c of this.state.collectibles) {
      if (c.collected) continue;
      const cRect = { x: c.x, y: c.y, width: 20, height: 20 };
      if (rectIntersect(p, cRect)) {
        c.collected = true;
        this.onCollect(c);
      }
    }
  }

  private onCollect(c: Collectible): void {
    const p = this.state.player;
    switch (c.type) {
      case 'coin':
        this.state.coins += c.value;
        this.state.score += c.value * 10 * DifficultyScaler.getScoreMultiplier(this.state.floor);
        this.particles.emit(c.x + 10, c.y + 10, 10, '#ffd93d');
        break;
      case 'stamina':
        p.stamina = Math.min(p.maxStamina, p.stamina + c.value);
        this.particles.emit(c.x + 10, c.y + 10, 10, '#ff6b35');
        break;
      case 'energy':
        p.dashCooldown = 0;
        this.particles.emit(c.x + 10, c.y + 10, 10, '#6bcb77');
        break;
    }
  }

  private updateParticles(): void {
    this.particles.update();
    this.state.particles = this.particles.particles;
  }

  private updateCamera(): void {
    const p = this.state.player;
    const targetY = p.y;
    if (targetY < this.state.highestY) {
      this.state.highestY = targetY;
    }
    this.state.cameraY = this.state.highestY;
  }

  private generateNewContent(): void {
    while (this.state.platforms.length > 0) {
      const highest = this.state.platforms.reduce((min, p) => (p.y < min.y ? p : min));
      if (highest.y > this.state.cameraY - this.state.worldHeight) {
        break;
      }
      const newPlatform = this.generator.generateNextPlatform(this.state.floor + this.state.platforms.length);
      this.state.platforms.push(newPlatform);

      const trap = this.generator.generateTrap(newPlatform, this.state.floor + this.state.platforms.length);
      if (trap) this.state.traps.push(trap);

      const collectible = this.generator.generateCollectible(newPlatform, this.state.floor + this.state.platforms.length);
      if (collectible) this.state.collectibles.push(collectible);
    }
  }

  private cleanup(): void {
    const cullY = this.state.cameraY + this.state.worldHeight + 200;
    this.state.platforms = this.state.platforms.filter((p) => p.y < cullY);
    this.state.traps = this.state.traps.filter((t) => t.y < cullY);
    this.state.collectibles = this.state.collectibles.filter((c) => c.y < cullY && !c.collected);
  }

  private updateScore(): void {
    const startY = this.canvas.height * 0.6;
    const newFloor = Math.max(0, Math.floor((startY - this.state.highestY) / 100));
    if (newFloor > this.state.floor) {
      const gained = newFloor - this.state.floor;
      this.state.score += gained * 100 * DifficultyScaler.getScoreMultiplier(this.state.floor);
      this.state.floor = newFloor;
    }
  }

  private render(): void {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.renderer.render(this.state);
  }

  togglePause(): void {
    this.state.paused = !this.state.paused;
    this.callbacks.onPause(this.state.paused);
  }

  private gameOver(): void {
    if (this.state.gameOver) return;
    this.state.gameOver = true;
    this.callbacks.onGameOver(
      Math.floor(this.state.score),
      this.state.floor,
      this.state.coins,
      this.isDaily,
      this.seed
    );
  }

  destroy(): void {
    this.destroyed = true;
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
    }
    this.input.destroy();
  }

  getState(): GameState {
    return this.state;
  }
}
