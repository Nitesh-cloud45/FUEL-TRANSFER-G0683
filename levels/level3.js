export const LEVEL_3 = Object.freeze({
  id: 3,
  name: "Asteroid Run",
  dockingScale: 0.55,
  receiver: Object.freeze({ name: "ATLAS-04", x: 0.84, y: 0.5, angle: Math.PI, scale: 0.82 }),
  player: Object.freeze({ x: 0.13, y: 0.5, angle: 0, scale: 1 }),
  obstacles: Object.freeze([
    Object.freeze({ type: "asteroid", x: 0.33, y: 0.49, radius: 27, seed: 101 }),
    Object.freeze({ type: "debris", x: 0.46, y: 0.32, radius: 15, seed: 103, destructible: true, health: 4 }),
    Object.freeze({ type: "asteroid", x: 0.56, y: 0.56, radius: 24, seed: 107, destructible: true, health: 4 }),
    Object.freeze({ type: "debris", x: 0.68, y: 0.33, radius: 16, seed: 109, destructible: true, health: 4 }),
    Object.freeze({ type: "asteroid", x: 0.71, y: 0.61, radius: 23, seed: 113 }),
  ]),
});