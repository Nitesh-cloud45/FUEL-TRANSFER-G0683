import { GAME_CONFIG } from "../js/config.js";

export class ParticleSystem {
  constructor() {
    this.particles = [];
    this.emissionCarry = 0;
  }

  emitExhaust(ship, delta, reverse = false) {
    const rate = GAME_CONFIG.effects.exhaustRate * (reverse ? 0.48 : 1);
    this.emissionCarry += rate * delta;
    const count = Math.floor(this.emissionCarry);
    this.emissionCarry -= count;
    const direction = reverse ? 1 : -1;
    const cos = Math.cos(ship.angle);
    const sin = Math.sin(ship.angle);
    const exhaustOffset = reverse ? 31 : -35;
    const exhaustX = ship.x + cos * exhaustOffset * ship.scale;
    const exhaustY = ship.y + sin * exhaustOffset * ship.scale;

    for (let index = 0; index < count; index += 1) {
      if (this.particles.length >= GAME_CONFIG.effects.particleLimit) this.particles.shift();
      const spread = (Math.random() - 0.5) * 0.65;
      const angle = ship.angle + (reverse ? 0 : Math.PI) + spread;
      const speed = 42 + Math.random() * 85;
      this.particles.push({
        x: exhaustX,
        y: exhaustY,
        vx: Math.cos(angle) * speed + ship.vx * 0.18,
        vy: Math.sin(angle) * speed + ship.vy * 0.18,
        life: 0.28 + Math.random() * 0.28,
        maxLife: 0.56,
        size: 1.3 + Math.random() * 2.2,
        hue: Math.random() > 0.46 ? 188 : 28,
      });
    }
  }

  emitImpactSparks(x, y, normalX = 0, normalY = -1, count = 12, hue = 24) {
    const baseAngle = Math.atan2(normalY, normalX);
    for (let index = 0; index < count; index += 1) {
      if (this.particles.length >= GAME_CONFIG.effects.particleLimit) this.particles.shift();
      const angle = baseAngle + (Math.random() - 0.5) * 2.2;
      const speed = 55 + Math.random() * 120;
      const life = 0.25 + Math.random() * 0.25;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life,
        maxLife: life,
        size: 1.4 + Math.random() * 2.2,
        hue: Math.random() > 0.35 ? hue : 44,
      });
    }
  }

  emitFuelJet(ship, target = null) {
    const exhaustAngle = ship.angle + Math.PI;
    const originX = ship.x + Math.cos(exhaustAngle) * 26 * ship.scale;
    const originY = ship.y + Math.sin(exhaustAngle) * 26 * ship.scale;
    const targetDistance = target ? Math.hypot(target.x - originX, target.y - originY) : 115;
    for (let index = 0; index < 22; index += 1) {
      if (this.particles.length >= GAME_CONFIG.effects.particleLimit) this.particles.shift();
      const spread = (Math.random() - 0.5) * 0.24;
      const angle = exhaustAngle + spread;
      const speed = Math.max(140, targetDistance * 2.4) + Math.random() * 90;
      const life = 0.26 + Math.random() * 0.18;
      this.particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life,
        maxLife: life,
        size: 1.8 + Math.random() * 2.6,
        hue: Math.random() > 0.3 ? 186 : 162,
      });
    }
  }

  emitExplosion(x, y, hue = 32) {
    for (let index = 0; index < 26; index += 1) {
      if (this.particles.length >= GAME_CONFIG.effects.particleLimit) this.particles.shift();
      const angle = (index / 26) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
      const speed = 45 + Math.random() * 145;
      const life = 0.35 + Math.random() * 0.35;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life,
        maxLife: life,
        size: 2.0 + Math.random() * 3.0,
        hue: Math.random() > 0.45 ? hue : 188,
      });
    }
  }

  update(delta) {
    for (let index = this.particles.length - 1; index >= 0; index -= 1) {
      const particle = this.particles[index];
      particle.life -= delta;
      if (particle.life <= 0) {
        this.particles.splice(index, 1);
        continue;
      }
      particle.x += particle.vx * delta;
      particle.y += particle.vy * delta;
      particle.vx *= Math.exp(-1.3 * delta);
      particle.vy *= Math.exp(-1.3 * delta);
    }
  }

  render(context) {
    for (const particle of this.particles) {
      const alpha = Math.max(0, particle.life / particle.maxLife);
      context.globalAlpha = alpha;
      context.fillStyle = `hsl(${particle.hue} 100% ${particle.hue === 188 ? 72 : 63}%)`;
      context.shadowBlur = 10;
      context.shadowColor = context.fillStyle;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.size * alpha, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
    context.shadowBlur = 0;
  }
}