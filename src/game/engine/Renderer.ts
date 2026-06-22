import type { GameState, Platform, Trap, Collectible, Particle, Player } from '../types';
import { getSkin } from '../config';
import { map } from '@/utils/math';

const STAR_LAYERS = 3;
const STARS_PER_LAYER = 60;

interface Star {
  x: number;
  y: number;
  size: number;
  twinkle: number;
  speed: number;
}

export class Renderer {
  private ctx: CanvasRenderingContext2D;
  private width: number;
  private height: number;
  private stars: Star[][] = [];
  private time: number = 0;
  private skinId: string;

  constructor(ctx: CanvasRenderingContext2D, width: number, height: number, skinId: string) {
    this.ctx = ctx;
    this.width = width;
    this.height = height;
    this.skinId = skinId;
    this.initStars();
  }

  private initStars(): void {
    this.stars = [];
    for (let l = 0; l < STAR_LAYERS; l++) {
      const layer: Star[] = [];
      for (let i = 0; i < STARS_PER_LAYER; i++) {
        layer.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          size: Math.random() * 2 + 0.5 + l * 0.5,
          twinkle: Math.random() * Math.PI * 2,
          speed: 0.3 + l * 0.3,
        });
      }
      this.stars.push(layer);
    }
  }

  setSkin(skinId: string): void {
    this.skinId = skinId;
  }

  resize(width: number, height: number): void {
    this.width = width;
    this.height = height;
    this.initStars();
  }

  render(state: GameState): void {
    this.time += 0.016;
    const shakeX = state.screenShake > 0 ? (Math.random() - 0.5) * state.screenShake : 0;
    const shakeY = state.screenShake > 0 ? (Math.random() - 0.5) * state.screenShake : 0;

    this.ctx.save();
    this.ctx.translate(shakeX, shakeY);

    this.renderBackground(state.cameraY, state.floor);
    this.renderStars(state.cameraY);

    this.ctx.save();
    this.ctx.translate(0, -state.cameraY + this.height * 0.6);

    this.renderPlatforms(state.platforms);
    this.renderTraps(state.traps);
    this.renderCollectibles(state.collectibles);
    this.renderParticles(state.particles);
    this.renderPlayer(state.player);

    this.ctx.restore();
    this.ctx.restore();
  }

  private renderBackground(cameraY: number, floor: number): void {
    const heightFactor = Math.min(1, floor / 200);
    const gradient = this.ctx.createLinearGradient(0, 0, 0, this.height);

    if (heightFactor < 0.4) {
      gradient.addColorStop(0, '#0f0c29');
      gradient.addColorStop(0.5, '#302b63');
      gradient.addColorStop(1, '#24243e');
    } else if (heightFactor < 0.75) {
      const t = (heightFactor - 0.4) / 0.35;
      gradient.addColorStop(0, this.lerpColor('#0f0c29', '#1a0a2e', t));
      gradient.addColorStop(0.5, this.lerpColor('#302b63', '#6b2d5b', t));
      gradient.addColorStop(1, this.lerpColor('#24243e', '#8b3a3a', t));
    } else {
      const t = (heightFactor - 0.75) / 0.25;
      gradient.addColorStop(0, this.lerpColor('#1a0a2e', '#3d2c1a', t));
      gradient.addColorStop(0.5, this.lerpColor('#6b2d5b', '#d4a017', t));
      gradient.addColorStop(1, this.lerpColor('#8b3a3a', '#f4d03f', t));
    }

    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, this.width, this.height);
  }

  private lerpColor(c1: string, c2: string, t: number): string {
    const r1 = parseInt(c1.slice(1, 3), 16);
    const g1 = parseInt(c1.slice(3, 5), 16);
    const b1 = parseInt(c1.slice(5, 7), 16);
    const r2 = parseInt(c2.slice(1, 3), 16);
    const g2 = parseInt(c2.slice(3, 5), 16);
    const b2 = parseInt(c2.slice(5, 7), 16);
    const r = Math.round(r1 + (r2 - r1) * t);
    const g = Math.round(g1 + (g2 - g1) * t);
    const b = Math.round(b1 + (b2 - b1) * t);
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  }

  private renderStars(cameraY: number): void {
    for (let l = 0; l < this.stars.length; l++) {
      const layer = this.stars[l];
      const parallax = layer[0].speed;
      for (const star of layer) {
        const offsetY = (cameraY * parallax) % this.height;
        let y = (star.y - offsetY) % this.height;
        if (y < 0) y += this.height;
        const alpha = 0.3 + Math.sin(this.time * 2 + star.twinkle) * 0.4 + 0.3;
        this.ctx.fillStyle = `rgba(255, 255, 255, ${alpha * (0.5 + l * 0.25)})`;
        this.ctx.fillRect(star.x, y, star.size, star.size);
      }
    }
  }

  private renderPlatforms(platforms: Platform[]): void {
    for (const p of platforms) {
      let color = '#00f5ff';
      let glowColor = '#00f5ff';
      switch (p.type) {
        case 'normal':
          color = '#4a5568';
          glowColor = '#00f5ff';
          break;
        case 'moving':
          color = '#7c3aed';
          glowColor = '#a78bfa';
          break;
        case 'fragile':
          color = p.durability !== undefined && p.durability <= 1 ? '#991b1b' : '#b45309';
          glowColor = '#f59e0b';
          break;
        case 'bouncy':
          color = '#059669';
          glowColor = '#34d399';
          break;
      }

      this.ctx.shadowColor = glowColor;
      this.ctx.shadowBlur = 12;
      this.ctx.fillStyle = color;
      this.ctx.fillRect(p.x, p.y, p.width, p.height);

      this.ctx.shadowBlur = 0;
      this.ctx.fillStyle = glowColor;
      this.ctx.fillRect(p.x, p.y, p.width, 3);
      this.ctx.fillStyle = 'rgba(255,255,255,0.15)';
      this.ctx.fillRect(p.x, p.y + p.height - 2, p.width, 2);
    }
  }

  private renderTraps(traps: Trap[]): void {
    for (const t of traps) {
      this.ctx.shadowColor = '#ff2e93';
      this.ctx.shadowBlur = 10;
      this.ctx.fillStyle = '#ff2e93';

      const spikeCount = Math.max(2, Math.floor(t.width / 10));
      const spikeWidth = t.width / spikeCount;

      for (let i = 0; i < spikeCount; i++) {
        this.ctx.beginPath();
        this.ctx.moveTo(t.x + i * spikeWidth, t.y + t.height);
        this.ctx.lineTo(t.x + i * spikeWidth + spikeWidth / 2, t.y);
        this.ctx.lineTo(t.x + (i + 1) * spikeWidth, t.y + t.height);
        this.ctx.closePath();
        this.ctx.fill();
      }
      this.ctx.shadowBlur = 0;
    }
  }

  private renderCollectibles(collectibles: Collectible[]): void {
    for (const c of collectibles) {
      if (c.collected) continue;
      const bobY = c.y + Math.sin(this.time * 3 + c.bobOffset) * 5;

      switch (c.type) {
        case 'coin':
          this.ctx.shadowColor = '#ffd93d';
          this.ctx.shadowBlur = 15;
          this.ctx.fillStyle = '#ffd93d';
          this.ctx.beginPath();
          this.ctx.arc(c.x + 10, bobY + 10, 10, 0, Math.PI * 2);
          this.ctx.fill();
          this.ctx.shadowBlur = 0;
          this.ctx.fillStyle = '#f59e0b';
          this.ctx.font = 'bold 12px monospace';
          this.ctx.textAlign = 'center';
          this.ctx.fillText('$', c.x + 10, bobY + 14);
          break;
        case 'energy':
          this.ctx.shadowColor = '#6bcb77';
          this.ctx.shadowBlur = 15;
          this.ctx.fillStyle = '#6bcb77';
          this.ctx.beginPath();
          this.ctx.moveTo(c.x + 10, bobY);
          this.ctx.lineTo(c.x + 20, bobY + 12);
          this.ctx.lineTo(c.x + 12, bobY + 12);
          this.ctx.lineTo(c.x + 14, bobY + 20);
          this.ctx.lineTo(c.x, bobY + 8);
          this.ctx.lineTo(c.x + 8, bobY + 8);
          this.ctx.lineTo(c.x + 6, bobY);
          this.ctx.closePath();
          this.ctx.fill();
          break;
        case 'stamina':
          this.ctx.shadowColor = '#ff6b35';
          this.ctx.shadowBlur = 15;
          this.ctx.fillStyle = '#ff6b35';
          this.ctx.beginPath();
          this.ctx.moveTo(c.x + 10, bobY + 20);
          this.ctx.bezierCurveTo(c.x - 5, bobY + 8, c.x + 5, bobY, c.x + 10, bobY + 6);
          this.ctx.bezierCurveTo(c.x + 15, bobY, c.x + 25, bobY + 8, c.x + 10, bobY + 20);
          this.ctx.fill();
          break;
      }
      this.ctx.shadowBlur = 0;
    }
  }

  private renderParticles(particles: Particle[]): void {
    for (const p of particles) {
      this.ctx.globalAlpha = p.life;
      this.ctx.fillStyle = p.color;
      this.ctx.shadowColor = p.color;
      this.ctx.shadowBlur = 5;
      this.ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    this.ctx.globalAlpha = 1;
    this.ctx.shadowBlur = 0;
  }

  private renderPlayer(player: Player): void {
    const skin = getSkin(this.skinId);
    const squash = player.squashStretch;
    const w = player.width * (1 - squash * 0.3);
    const h = player.height * (1 + squash * 0.3);
    const cx = player.x + player.width / 2;
    const cy = player.y + player.height;

    this.ctx.save();
    this.ctx.translate(cx, cy);

    if (player.invulnerable > 0 && Math.floor(player.invulnerable * 10) % 2 === 0) {
      this.ctx.globalAlpha = 0.4;
    }

    if (player.isDashing) {
      this.ctx.shadowColor = skin.glowColor;
      this.ctx.shadowBlur = 30;
    } else {
      this.ctx.shadowColor = skin.glowColor;
      this.ctx.shadowBlur = 15;
    }

    this.ctx.fillStyle = skin.color;
    this.ctx.fillRect(-w / 2, -h, w, h);

    this.ctx.shadowBlur = 0;
    this.ctx.fillStyle = 'rgba(255,255,255,0.3)';
    this.ctx.fillRect(-w / 2 + 2, -h + 2, w - 4, 3);

    const eyeY = -h + h * 0.35;
    const eyeOffset = player.facing * 3;
    this.ctx.fillStyle = '#ffffff';
    this.ctx.fillRect(-w / 4 - 2 + eyeOffset, eyeY, 4, 5);
    this.ctx.fillRect(w / 4 - 2 + eyeOffset, eyeY, 4, 5);
    this.ctx.fillStyle = '#000000';
    this.ctx.fillRect(-w / 4 - 1 + eyeOffset + player.facing, eyeY + 1, 2, 3);
    this.ctx.fillRect(w / 4 - 1 + eyeOffset + player.facing, eyeY + 1, 2, 3);

    this.ctx.restore();
  }
}
