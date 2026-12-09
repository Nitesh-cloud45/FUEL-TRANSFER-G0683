import { GAME_CONFIG } from "../js/config.js";
import { updateMovement } from "../systems/movement.js";
import { SpaceShip } from "./spaceship.js";

export class FuelShip extends SpaceShip {
  constructor(options) {
    super({ ...options, role: "fuel", name: options.name ?? "G0683" });
  }

  update(delta, input, bounds, particles) {
    const movement = updateMovement(this, input, delta, bounds);
    const power = movement.thrusting ? 1 : movement.reversing ? 0.55 : 0;
    this.updateAnimation(delta, power);
    if (power > 0) particles.emitExhaust(this, delta, movement.reversing);
    return Math.hypot(this.vx, this.vy) / GAME_CONFIG.physics.maxSpeed;
  }
}