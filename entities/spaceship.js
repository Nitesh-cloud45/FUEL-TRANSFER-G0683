export class SpaceShip {
  constructor({
    x,
    y,
    angle = 0,
    scale = 1,
    role = "fuel",
    name = "G0683",
    fuelCapacity = 100,
    fuel = fuelCapacity,
    portScale = 1,
  }) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.angle = angle;
    this.angularVelocity = 0;
    this.scale = scale;
    this.role = role;
    this.name = name;
    this.time = Math.random() * Math.PI * 2;
    this.enginePower = 0;
    this.reversePower = 0;
    this.fuelCapacity = fuelCapacity;
    this.fuel = Math.max(0, Math.min(fuel, fuelCapacity));
    this.portScale = portScale;
    this.hull = role === "receiver" ? 100 : 100;
    this.collisionCooldown = 0;
    this.impactFlash = 0;
  }

  updateAnimation(delta, enginePower = 0, reversePower = 0) {
    this.time += delta;
    this.enginePower = enginePower;
    this.reversePower = reversePower;
    this.impactFlash = Math.max(0, this.impactFlash - delta);
  }

  render(context) {
    const receiving = this.role === "receiver";
    const bob = Math.sin(this.time * 1.25) * (receiving ? 1.4 : 0.7);
    const enginePulse = 0.8 + Math.sin(this.time * 19) * 0.12;
    context.save();
    context.translate(this.x, this.y + bob);
    context.rotate(this.angle);
    context.scale(this.scale, this.scale);

    if (receiving) {
      context.fillStyle = "#b781a4";
      context.strokeStyle = "rgba(255, 197, 194, 0.72)";
      context.lineWidth = 1;
      context.fillRect(-18, -28, 27, 8);
      context.strokeRect(-18, -28, 27, 8);
      context.fillRect(-18, 20, 27, 8);
      context.strokeRect(-18, 20, 27, 8);
      context.strokeStyle = "rgba(255, 222, 196, 0.62)";
      context.beginPath();
      context.moveTo(-12, -20);
      context.lineTo(-12, -10);
      context.moveTo(-12, 10);
      context.lineTo(-12, 20);
      context.stroke();
    }

    context.save();
    context.globalCompositeOperation = "lighter";
    const exhaustLength = (receiving ? 17 : 19) + this.enginePower * 23;
    const exhaust = context.createLinearGradient(-24, 0, -24 - exhaustLength, 0);
    exhaust.addColorStop(0, `rgba(${receiving ? "255, 187, 106" : "83, 242, 255"}, ${0.72 * enginePulse})`);
    exhaust.addColorStop(0.38, `rgba(${receiving ? "255, 120, 84" : "89, 128, 255"}, ${0.36 * enginePulse})`);
    exhaust.addColorStop(1, "rgba(118, 102, 255, 0)");
    context.fillStyle = exhaust;
    context.beginPath();
    context.moveTo(-25, -5);
    context.lineTo(-25 - exhaustLength, -1.6);
    context.quadraticCurveTo(-31 - exhaustLength, 0, -25 - exhaustLength, 1.6);
    context.lineTo(-25, 5);
    context.closePath();
    context.fill();
    context.restore();

    if (this.reversePower > 0) {
      context.save();
      context.globalCompositeOperation = "lighter";
      const reverseExhaust = context.createLinearGradient(24, 0, 40, 0);
      reverseExhaust.addColorStop(0, `rgba(255, 177, 108, ${0.72 * this.reversePower})`);
      reverseExhaust.addColorStop(0.5, `rgba(255, 112, 111, ${0.28 * this.reversePower})`);
      reverseExhaust.addColorStop(1, "rgba(255, 112, 111, 0)");
      context.fillStyle = reverseExhaust;
      context.beginPath();
      context.moveTo(23, -3);
      context.lineTo(39, -1);
      context.quadraticCurveTo(43, 0, 39, 1);
      context.lineTo(23, 3);
      context.closePath();
      context.fill();
      context.restore();
    }

    context.shadowBlur = 20;
    context.shadowColor = receiving ? "rgba(255, 168, 117, 0.55)" : "rgba(65, 204, 255, 0.56)";
    context.fillStyle = receiving ? "#c97f81" : "#7494d9";
    this.drawPolygon(context, [[-19, -5], [-33, -18], [-12, -16], [1, -8], [2, 8], [-12, 16], [-33, 18], [-19, 5]]);
    context.fill();
    context.shadowBlur = 0;

    context.fillStyle = receiving ? "#e4a178" : "#88b4ef";
    this.drawPolygon(context, [[-30, -15], [-40, -19], [-35, -8], [-22, -4]]);
    context.fill();
    this.drawPolygon(context, [[-30, 15], [-40, 19], [-35, 8], [-22, 4]]);
    context.fill();

    const hull = context.createLinearGradient(-28, -10, 28, 8);
    hull.addColorStop(0, receiving ? "#a36e8a" : "#536caa");
    hull.addColorStop(0.42, receiving ? "#e1c0ae" : "#d6e8f4");
    hull.addColorStop(0.68, receiving ? "#f5d4ae" : "#f0f7ff");
    hull.addColorStop(1, receiving ? "#bc7780" : "#63a6d8");
    context.fillStyle = hull;
    context.strokeStyle = receiving ? "rgba(255, 221, 193, 0.82)" : "rgba(210, 243, 255, 0.92)";
    context.lineWidth = 1.1;
    context.beginPath();
    context.moveTo(-28, -7);
    context.lineTo(-18, -9);
    context.lineTo(3, -7);
    context.lineTo(24, -4);
    context.quadraticCurveTo(32, 0, 24, 4);
    context.lineTo(3, 7);
    context.lineTo(-18, 9);
    context.lineTo(-28, 7);
    context.closePath();
    context.fill();
    context.stroke();

    const canopy = context.createLinearGradient(5, -6, 19, 7);
    canopy.addColorStop(0, "#e5ffff");
    canopy.addColorStop(0.32, receiving ? "#6ee1ee" : "#6ce9f4");
    canopy.addColorStop(1, receiving ? "#3d82b5" : "#4468b8");
    context.fillStyle = canopy;
    context.strokeStyle = "rgba(222, 255, 255, 0.8)";
    context.lineWidth = 0.8;
    context.beginPath();
    context.moveTo(6, -5.3);
    context.lineTo(20, -3);
    context.quadraticCurveTo(27, 0, 20, 3);
    context.lineTo(6, 5.3);
    context.quadraticCurveTo(3, 0, 6, -5.3);
    context.fill();
    context.stroke();

    context.fillStyle = receiving ? "#ffbc79" : "#ffd27a";
    for (const side of [-1, 1]) {
      context.beginPath();
      context.arc(-19, side * 11.5, 1.5, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = receiving ? "#76e5ff" : "#ff9d87";
      context.beginPath();
      context.arc(22, side * 4, 1.15, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = receiving ? "#ffbc79" : "#ffd27a";
    }

    context.fillStyle = receiving ? "#ffd2a2" : "#8df2f5";
    context.fillRect(-28, -4, 5, 8);

    if (receiving) {
      const visualPortScale = Math.max(0.58, this.portScale);
      context.save();
      context.translate(28 * this.portScale, 0);
      context.scale(visualPortScale, visualPortScale);
      context.shadowBlur = 12;
      context.shadowColor = "#79f2ff";
      context.fillStyle = "#173f5d";
      context.strokeStyle = "#9effff";
      context.lineWidth = 1.4;
      context.beginPath();
      context.arc(0, 0, 5.3, 0, Math.PI * 2);
      context.fill();
      context.stroke();
      context.shadowBlur = 0;
      context.fillStyle = "#72f1ff";
      context.beginPath();
      context.arc(0, 0, 1.8, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = "rgba(255, 217, 132, 0.82)";
      context.lineWidth = 0.8;
      context.beginPath();
      context.arc(0, 0, 8.5, 0, Math.PI * 2);
      context.stroke();
      context.restore();
    }
    if (this.impactFlash > 0) {
      context.globalAlpha = Math.min(0.65, this.impactFlash / 0.28);
      context.fillStyle = "#ff9d87";
      context.beginPath();
      context.ellipse(0, 0, 30, 14, 0, 0, Math.PI * 2);
      context.fill();
      context.globalAlpha = 1;
    }
    context.restore();
  }

  drawPolygon(context, points) {
    context.beginPath();
    context.moveTo(points[0][0], points[0][1]);
    for (let index = 1; index < points.length; index += 1) {
      context.lineTo(points[index][0], points[index][1]);
    }
    context.closePath();
  }
}