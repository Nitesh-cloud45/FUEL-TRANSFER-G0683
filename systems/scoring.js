export function calculateRescueScore({ elapsed, hull, collisions, stability }) {
  const timeBonus = Math.max(0, 450 - Math.round(elapsed) * 5);
  const hullBonus = Math.round(hull * 3);
  const collisionPenalty = collisions * 65;
  const stabilityBonus = Math.round(stability * 250);
  return Math.max(0, 300 + timeBonus + hullBonus + stabilityBonus - collisionPenalty);
}