export function integrateVelocity(entity, delta, maxSpeed) {
  entity.x += entity.vx * delta;
  entity.y += entity.vy * delta;
  const speed = Math.hypot(entity.vx, entity.vy);
  if (speed > maxSpeed) {
    const scale = maxSpeed / speed;
    entity.vx *= scale;
    entity.vy *= scale;
  }
}

export function constrainToBounds(entity, width, height, margin) {
  const left = margin;
  const right = Math.max(left, width - margin);
  const top = margin;
  const bottom = Math.max(top, height - margin);
  if (entity.x < left) {
    entity.x = left;
    entity.vx = Math.max(0, entity.vx);
  } else if (entity.x > right) {
    entity.x = right;
    entity.vx = Math.min(0, entity.vx);
  }
  if (entity.y < top) {
    entity.y = top;
    entity.vy = Math.max(0, entity.vy);
  } else if (entity.y > bottom) {
    entity.y = bottom;
    entity.vy = Math.min(0, entity.vy);
  }
}