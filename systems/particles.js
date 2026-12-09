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