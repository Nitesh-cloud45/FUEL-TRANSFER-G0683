function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

export class SpaceEnvironment {
  constructor() {
    const random = seededRandom(683071);
    this.stars = Array.from({ length: 190 }, (_, index) => ({
      x: random(),
      y: random(),
      radius: 0.45 + random() * (index < 50 ? 1.25 : 0.75),
      phase: random() * Math.PI * 2,
      speed: 0.6 + random() * 1.8,
      layer: index < 45 ? 0.28 : index < 120 ? 0.62 : 1,
      tint: random(),
    }));
    this.asteroids = Array.from({ length: 9 }, () => ({
      x: random(),
      y: random(),
      radius: 2 + random() * 5,
      rotation: random() * Math.PI * 2,
      speed: (random() - 0.5) * 0.1,
      facets: Array.from({ length: 6 }, () => 0.72 + random() * 0.56),
    }));
    this.time = 0;
  }

  update(delta, reducedMotion = false) {
    if (!reducedMotion) this.time += delta;
  }

  render(context, width, height, parallaxX = 0, parallaxY = 0) {
    const background = context.createLinearGradient(0, 0, width * 0.78, height);
    background.addColorStop(0, "#111b3b");
    background.addColorStop(0.48, "#111b35");
    background.addColorStop(1, "#17112e");
    context.fillStyle = background;
    context.fillRect(0, 0, width, height);
    this.drawNebula(context, width, height);
    this.drawPlanets(context, width, height);
    this.drawStars(context, width, height, parallaxX, parallaxY);
    this.drawAsteroids(context, width, height, parallaxX, parallaxY);
    this.drawDistantLights(context, width, height);
  }

  drawNebula(context, width, height) {
    context.save();
    context.globalCompositeOperation = "screen";
    const clouds = [
      { x: 0.2, y: 0.31, radius: 0.38, color: "60, 67, 201", alpha: 0.23 },
      { x: 0.73, y: 0.7, radius: 0.34, color: "187, 56, 184", alpha: 0.18 },
      { x: 0.53, y: 0.18, radius: 0.24, color: "40, 151, 196", alpha: 0.14 },
      { x: 0.9, y: 0.26, radius: 0.2, color: "224, 105, 61", alpha: 0.11 },
    ];
    for (const cloud of clouds) {
      const x = cloud.x * width + Math.sin(this.time * 0.035 + cloud.y * 8) * 9;
      const y = cloud.y * height + Math.cos(this.time * 0.03 + cloud.x * 7) * 7;
      const radius = Math.max(width, height) * cloud.radius;
      const glow = context.createRadialGradient(x, y, 0, x, y, radius);
      glow.addColorStop(0, `rgba(${cloud.color}, ${cloud.alpha})`);
      glow.addColorStop(0.38, `rgba(${cloud.color}, ${cloud.alpha * 0.48})`);
      glow.addColorStop(1, `rgba(${cloud.color}, 0)`);
      context.fillStyle = glow;
      context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
    context.restore();
  }

  drawPlanets(context, width, height) {
    const scale = Math.min(width, height);
    const planetX = width * 0.83;
    const planetY = height * 0.23;
    const planetRadius = scale * 0.105;
    context.save();
    context.globalAlpha = 0.8;
    context.shadowBlur = 34;
    context.shadowColor = "rgba(102, 121, 255, 0.4)";

    context.save();
    context.translate(planetX, planetY);
    context.rotate(-0.2);
    context.strokeStyle = "rgba(203, 169, 255, 0.36)";
    context.lineWidth = Math.max(2, scale * 0.007);
    context.beginPath();
    context.ellipse(0, 0, planetRadius * 1.75, planetRadius * 0.42, 0, 0, Math.PI * 2);
    context.stroke();
    context.restore();

    const planet = context.createRadialGradient(
      planetX - planetRadius * 0.36, planetY - planetRadius * 0.42, planetRadius * 0.05,
      planetX, planetY, planetRadius * 1.15,
    );
    planet.addColorStop(0, "#c2a8ff");
    planet.addColorStop(0.3, "#817bed");
    planet.addColorStop(0.72, "#414d9f");
    planet.addColorStop(1, "#242c69");
    context.fillStyle = planet;
    context.beginPath();
    context.arc(planetX, planetY, planetRadius, 0, Math.PI * 2);
    context.fill();
    context.shadowBlur = 0;

    context.save();
    context.beginPath();
    context.arc(planetX, planetY, planetRadius * 0.99, -0.5, 2.8);
    context.clip();
    for (let band = 0; band < 5; band += 1) {
      const y = planetY - planetRadius * 0.62 + band * planetRadius * 0.3;
      context.fillStyle = band % 2 ? "rgba(208, 164, 255, 0.12)" : "rgba(98, 212, 255, 0.1)";
      context.fillRect(planetX - planetRadius, y, planetRadius * 2, planetRadius * 0.09);
    }
    context.restore();

    const moonX = width * 0.14;
    const moonY = height * 0.76;
    const moonRadius = scale * 0.042;
    const moon = context.createRadialGradient(
      moonX - moonRadius * 0.3, moonY - moonRadius * 0.4, 0,
      moonX, moonY, moonRadius * 1.15,
    );
    moon.addColorStop(0, "#f7c894");
    moon.addColorStop(0.62, "#b87c8b");
    moon.addColorStop(1, "#614268");
    context.fillStyle = moon;
    context.beginPath();
    context.arc(moonX, moonY, moonRadius, 0, Math.PI * 2);
    context.fill();
    context.globalAlpha = 0.15;
    context.fillStyle = "#ffcfad";
    for (const crater of [[-0.3, -0.2, 0.13], [0.2, 0.15, 0.19], [-0.05, 0.45, 0.09]]) {
      context.beginPath();
      context.arc(moonX + crater[0] * moonRadius, moonY + crater[1] * moonRadius, crater[2] * moonRadius, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
  }

  drawStars(context, width, height, parallaxX, parallaxY) {
    for (const star of this.stars) {
      const shimmer = 0.56 + Math.sin(this.time * star.speed + star.phase) * 0.34;
      const x = (star.x * width + parallaxX * star.layer + width) % width;
      const y = (star.y * height + parallaxY * star.layer + height) % height;
      const radius = star.radius * (star.layer === 1 ? 1 : 0.8);
      context.globalAlpha = shimmer * (star.layer === 1 ? 0.9 : 0.55);
      context.fillStyle = star.tint > 0.84 ? "#8deaff" : star.tint < 0.08 ? "#ffbd91" : "#e4e9ff";
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
      if (star.radius > 1.4 && star.tint > 0.7) {
        context.globalAlpha = shimmer * 0.25;
        context.fillRect(x - radius * 2.2, y - 0.45, radius * 4.4, 0.9);
      }
    }
    context.globalAlpha = 1;
  }

  drawAsteroids(context, width, height, parallaxX, parallaxY) {
    const scale = Math.min(width, height);
    for (const asteroid of this.asteroids) {
      const x = (asteroid.x * width + parallaxX * 0.22 + width) % width;
      const y = (asteroid.y * height + parallaxY * 0.22 + height) % height;
      context.save();
      context.translate(x, y);
      context.rotate(asteroid.rotation + this.time * asteroid.speed);
      context.strokeStyle = "rgba(174, 178, 215, 0.28)";
      context.lineWidth = 0.8;
      context.fillStyle = "rgba(108, 116, 161, 0.3)";
      context.beginPath();
      for (let point = 0; point < asteroid.facets.length; point += 1) {
        const angle = (point / asteroid.facets.length) * Math.PI * 2;
        const radius = asteroid.radius * asteroid.facets[point] * (scale / 600);
        const px = Math.cos(angle) * radius;
        const py = Math.sin(angle) * radius;
        if (point === 0) context.moveTo(px, py);
        else context.lineTo(px, py);
      }
      context.closePath();
      context.fill();
      context.stroke();
      context.restore();
    }
  }

  drawDistantLights(context, width, height) {
    context.save();
    context.globalAlpha = 0.18;
    context.strokeStyle = "#7de6ff";
    context.lineWidth = 1;
    for (let index = 0; index < 3; index += 1) {
      const x = width * (0.32 + index * 0.025);
      const y = height * (0.78 - index * 0.025);
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(x + 24 + index * 8, y - 3 - index * 2);
      context.stroke();
    }
    context.restore();
  }
}
