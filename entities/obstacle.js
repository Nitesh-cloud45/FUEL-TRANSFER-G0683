export class Obstacle {
  constructor({ type, x, y, radius, seed, destructible = false, health = 4, motion = null }) {
    this.type = type;
    this.x = x;
    this.y = y;
    this.homeX = x;
    this.homeY = y;
    this.radius = radius;
    this.seed = seed;
    this.destructible = destructible;
    this.health = health;
    this.maxHealth = health;
    this.destroyed = false;
    this.motion = motion;
    this.time = 0;
    this.impactFlash = 0;
    this.points = Array.from({ length: type === "debris" ? 6 : 9 }, (_, index) => {
      const variation = Math.sin(seed * 1.7 + index * 12.31) * 0.13;
      return 0.78 + ((Math.sin(seed + index * 4.77) + 1) / 2) * 0.27 + variation;
    });
    this.rotation = seed * 0.17;
  }

  update(delta, bounds) {
    this.time += delta;
    this.impactFlash = Math.max(0, this.impactFlash - delta);
    if (!this.motion) return;
    const offset = Math.sin(this.time * this.motion.speed + (this.motion.phase ?? 0));
    if (this.motion.axis === "x") {
      this.x = this.homeX + offset * this.motion.amplitude * bounds.width;
    } else {
      this.y = this.homeY + offset * this.motion.amplitude * bounds.height;
    }
  }

  takeFuelJetImpact() {
    if (!this.destructible || this.destroyed) return false;
    this.health = Math.max(0, this.health - 1);
    this.impactFlash = 0.28;
    this.destroyed = this.health === 0;
    return this.destroyed;
  }

  render(context, x, y, scale) {
    if (this.destroyed) return;
    const radius = this.radius * scale;
    context.save();
    context.translate(x, y);
    context.rotate(this.rotation);
    if (this.type === "debris") this.drawDebris(context, radius);
    else this.drawAsteroid(context, radius);
    if (this.impactFlash > 0) {
      context.globalAlpha = this.impactFlash / 0.28;
      context.fillStyle = "#b9fbff";
      context.beginPath();
      context.arc(0, 0, radius * 0.72, 0, Math.PI * 2);
      context.fill();
    }
    if (this.destructible) this.drawHealth(context, radius);
    context.restore();
  }

  drawHealth(context, radius) {
    const width = Math.max(20, radius * 1.7);
    const left = -width / 2;
    const top = -radius - 9;
    context.fillStyle = "rgba(5, 11, 24, 0.86)";
    context.fillRect(left, top, width, 3);
    context.fillStyle = this.health <= 1 ? "#ff8c77" : "#75eff0";
    context.fillRect(left, top, width * (this.health / this.maxHealth), 3);
  }

  drawAsteroid(context, radius) {
    const gradient = context.createRadialGradient(-radius * 0.28, -radius * 0.35, 0, 0, 0, radius * 1.2);
    gradient.addColorStop(0, "#a9a8c7");
    gradient.addColorStop(0.42, "#646982");
    gradient.addColorStop(1, "#31384f");
    context.fillStyle = gradient;
    context.strokeStyle = "rgba(204, 207, 240, 0.62)";
    context.lineWidth = 1.4;
    context.beginPath();
    this.traceShape(context, radius);
    context.closePath();
    context.fill();
    context.stroke();

    context.fillStyle = "rgba(38, 44, 71, 0.46)";
    for (let index = 0; index < 3; index += 1) {
      const angle = index * 2.2 + this.seed;
      const craterX = Math.cos(angle) * radius * 0.45;
      const craterY = Math.sin(angle) * radius * 0.34;
      context.beginPath();
      context.ellipse(craterX, craterY, radius * 0.11, radius * 0.075, angle, 0, Math.PI * 2);
      context.fill();
    }

    context.strokeStyle = "rgba(248, 180, 122, 0.5)";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(-radius * 0.22, -radius * 0.74);
    context.lineTo(radius * 0.08, -radius * 0.3);
    context.lineTo(-radius * 0.03, radius * 0.08);
    context.stroke();
  }

  drawDebris(context, radius) {
    const gradient = context.createLinearGradient(-radius, -radius, radius, radius);
    gradient.addColorStop(0, "#f5b873");
    gradient.addColorStop(0.45, "#9a6575");
    gradient.addColorStop(1, "#45456b");
    context.fillStyle = gradient;
    context.strokeStyle = "rgba(255, 201, 140, 0.78)";
    context.lineWidth = 1.2;
    context.beginPath();
    this.traceShape(context, radius);
    context.closePath();
    context.fill();
    context.stroke();
    context.strokeStyle = "rgba(255, 217, 160, 0.62)";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(-radius * 0.4, -radius * 0.28);
    context.lineTo(radius * 0.34, radius * 0.24);
    context.moveTo(radius * 0.2, -radius * 0.44);
    context.lineTo(-radius * 0.1, radius * 0.38);
    context.stroke();
    context.fillStyle = "#ffca7b";
    context.beginPath();
    context.arc(0, 0, radius * 0.14, 0, Math.PI * 2);
    context.fill();
  }

  traceShape(context, radius) {
    for (let index = 0; index < this.points.length; index += 1) {
      const angle = (index / this.points.length) * Math.PI * 2;
      const pointRadius = radius * this.points[index];
      const x = Math.cos(angle) * pointRadius;
      const y = Math.sin(angle) * pointRadius;
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
  }
}