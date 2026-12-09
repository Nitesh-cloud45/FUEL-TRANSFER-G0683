export const LEVEL_4 = Object.freeze({
  id: 4,
  name: "Shattered Relay",
  dockingScale: 0.45,
  player: Object.freeze({ x: 0.12, y: 0.52, angle: 0, scale: 1 }),
  receivers: Object.freeze([
    Object.freeze({ name: "BOREAL-11", x: 0.82, y: 0.33, angle: Math.PI, scale: 0.78 }),
    Object.freeze({ name: "KESTREL-09", x: 0.84, y: 0.73, angle: Math.PI, scale: 0.78 }),
  ]),
  rescue: Object.freeze({
    sourceFuel: 140,
    sourceFuelCapacity: 140,
    receiverFuel: 8,
    receiverTargetFuel: 34,
    requiredFuel: 26,
    transferRate: 7,
  }),
  obstacles: Object.freeze([
    Object.freeze({ type: "asteroid", x: 0.31, y: 0.27, radius: 24, seed: 127 }),
    Object.freeze({ type: "debris", x: 0.39, y: 0.72, radius: 15, seed: 131, destructible: true, health: 4 }),
    Object.freeze({ type: "asteroid", x: 0.49, y: 0.48, radius: 27, seed: 137, motion: Object.freeze({ axis: "y", amplitude: 0.09, speed: 0.85, phase: 0.7 }) }),
    Object.freeze({ type: "debris", x: 0.59, y: 0.3, radius: 16, seed: 139, destructible: true, health: 4 }),
    Object.freeze({ type: "asteroid", x: 0.65, y: 0.72, radius: 23, seed: 149, motion: Object.freeze({ axis: "x", amplitude: 0.06, speed: 0.7, phase: 1.9 }) }),
    Object.freeze({ type: "debris", x: 0.72, y: 0.51, radius: 13, seed: 151, destructible: true, health: 4 }),
  ]),
});