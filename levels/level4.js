export const LEVEL_4 = Object.freeze({
  id: 4,
  name: "Critical Operations",
  dockingScale: 0.35,
  player: Object.freeze({ x: 0.12, y: 0.5, angle: 0, scale: 1 }),
  receivers: Object.freeze([
    Object.freeze({ name: "BOREAL-11", x: 0.81, y: 0.34, angle: Math.PI, scale: 0.78 }),
    Object.freeze({ name: "KESTREL-09", x: 0.81, y: 0.6, angle: Math.PI, scale: 0.78 }),
  ]),
  rescue: Object.freeze({
    sourceFuel: 140,
    sourceFuelCapacity: 140,
    receiverFuel: 8,
    receiverTargetFuel: 34,
    requiredFuel: 26,
    transferRate: 8,
  }),
  obstacles: Object.freeze([
    Object.freeze({ type: "asteroid", x: 0.31, y: 0.27, radius: 24, seed: 127 }),
    Object.freeze({ type: "debris", x: 0.35, y: 0.57, radius: 15, seed: 131, destructible: true, health: 4 }),
    Object.freeze({ type: "asteroid", x: 0.49, y: 0.44, radius: 26, seed: 137, motion: Object.freeze({ axis: "y", amplitude: 0.09, speed: 0.85, phase: 0.7 }) }),
    Object.freeze({ type: "debris", x: 0.59, y: 0.28, radius: 16, seed: 139, destructible: true, health: 4 }),
    Object.freeze({ type: "asteroid", x: 0.7, y: 0.62, radius: 22, seed: 149, motion: Object.freeze({ axis: "x", amplitude: 0.05, speed: 0.7, phase: 1.9 }) }),
    Object.freeze({ type: "debris", x: 0.7, y: 0.45, radius: 13, seed: 151, destructible: true, health: 4 }),
  ]),
});