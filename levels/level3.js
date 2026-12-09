export const LEVEL_3 = Object.freeze({
  id: 3,
  name: "Fracture Corridor",
  dockingScale: 0.6,
  receiver: Object.freeze({ name: "ATLAS-04", x: 0.84, y: 0.5, angle: Math.PI, scale: 0.82 }),
  player: Object.freeze({ x: 0.13, y: 0.5, angle: 0, scale: 1 }),
  obstacles: Object.freeze([
    Object.freeze({ type: "asteroid", x: 0.34, y: 0.5, radius: 28, seed: 101 }),
    Object.freeze({ type: "debris", x: 0.47, y: 0.31, radius: 15, seed: 103, destructible: true, health: 4 }),
    Object.freeze({ type: "asteroid", x: 0.57, y: 0.69, radius: 25, seed: 107, destructible: true, health: 4 }),
    Object.freeze({ type: "debris", x: 0.69, y: 0.32, radius: 16, seed: 109, destructible: true, health: 4 }),
    Object.freeze({ type: "asteroid", x: 0.7, y: 0.72, radius: 24, seed: 113 }),
  ]),
});