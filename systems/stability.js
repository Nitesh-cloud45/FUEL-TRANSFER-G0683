export function wrapAngle(angle) {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}

export function measureRescueAlignment(player, receiver) {
  const playerConnector = {
    x: player.x + Math.cos(player.angle) * 32 * player.scale,
    y: player.y + Math.sin(player.angle) * 32 * player.scale,
  };
  const receiverPort = {
    x: receiver.x + Math.cos(receiver.angle) * 28 * receiver.scale * (receiver.portScale ?? 1),
    y: receiver.y + Math.sin(receiver.angle) * 28 * receiver.scale * (receiver.portScale ?? 1),
  };
  const relativeSpeed = Math.hypot(player.vx - receiver.vx, player.vy - receiver.vy);
  const alignment = Math.abs(wrapAngle(player.angle - receiver.angle - Math.PI));

  return {
    distance: Math.hypot(receiverPort.x - playerConnector.x, receiverPort.y - playerConnector.y),
    alignment,
    relativeSpeed,
    playerConnector,
    receiverPort,
  };
}

export function measureTransferStability(metrics, limits) {
  return {
    distance: Math.max(0, 1 - metrics.distance / limits.maxConnectedDistance),
    alignment: Math.max(0, 1 - metrics.alignment / limits.maxConnectedAngle),
    velocity: Math.max(0, 1 - metrics.relativeSpeed / limits.maxConnectedSpeed),
    overall: Math.max(0, Math.min(
      1 - metrics.distance / limits.maxConnectedDistance,
      1 - metrics.alignment / limits.maxConnectedAngle,
      1 - metrics.relativeSpeed / limits.maxConnectedSpeed,
    )),
  };
}