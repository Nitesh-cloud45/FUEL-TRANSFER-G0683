export function resolveObstacleCollisions(ship, obstacles, shipRadius) {
  const contacts = [];
  for (const obstacle of obstacles) {
    if (obstacle.destroyed) continue;
    const dx = ship.x - obstacle.x;
    const dy = ship.y - obstacle.y;
    const minimumDistance = shipRadius + obstacle.radius;
    const distanceSquared = dx * dx + dy * dy;
    if (distanceSquared >= minimumDistance * minimumDistance) continue;

    const distance = Math.sqrt(distanceSquared);
    const normalX = distance > 0 ? dx / distance : 1;
    const normalY = distance > 0 ? dy / distance : 0;
    const obstacleVx = obstacle.vx ?? 0;
    const obstacleVy = obstacle.vy ?? 0;
    const relativeSpeed = (ship.vx - obstacleVx) * normalX + (ship.vy - obstacleVy) * normalY;
    const impactSpeed = Math.max(0, -relativeSpeed);
    ship.x = obstacle.x + normalX * minimumDistance;
    ship.y = obstacle.y + normalY * minimumDistance;

    if (impactSpeed > 0) {
      const restitution = obstacle.type === "asteroid" ? 0.42 : 0.28;
      ship.vx += (1 + restitution) * impactSpeed * normalX;
      ship.vy += (1 + restitution) * impactSpeed * normalY;
    }
    contacts.push({
      obstacle,
      impactSpeed,
      normalX,
      normalY,
      contactX: obstacle.x + normalX * obstacle.radius,
      contactY: obstacle.y + normalY * obstacle.radius,
    });
  }
  return contacts;
}

export function resolveShipCollision(first, second, firstRadius, secondRadius) {
  const dx = first.x - second.x;
  const dy = first.y - second.y;
  const minimumDistance = firstRadius + secondRadius;
  const distanceSquared = dx * dx + dy * dy;
  if (distanceSquared >= minimumDistance * minimumDistance) return null;

  const distance = Math.sqrt(distanceSquared);
  const normalX = distance > 0 ? dx / distance : 1;
  const normalY = distance > 0 ? dy / distance : 0;
  const relativeSpeed = (first.vx - second.vx) * normalX + (first.vy - second.vy) * normalY;
  const impactSpeed = Math.max(0, -relativeSpeed);
  const overlap = minimumDistance - distance;
  first.x += normalX * overlap * 0.5;
  first.y += normalY * overlap * 0.5;
  second.x -= normalX * overlap * 0.5;
  second.y -= normalY * overlap * 0.5;

  if (impactSpeed > 0) {
    const impulse = (1 + 0.28) * impactSpeed * 0.5;
    first.vx += impulse * normalX;
    first.vy += impulse * normalY;
    second.vx -= impulse * normalX;
    second.vy -= impulse * normalY;
  }
  return {
    impactSpeed,
    normalX,
    normalY,
    contactX: second.x + normalX * secondRadius,
    contactY: second.y + normalY * secondRadius,
  };
}

export function distanceBetween(first, second) {
  return Math.hypot(second.x - first.x, second.y - first.y);
}