import { GAME_CONFIG } from "../js/config.js";
import { updateMovement } from "../systems/movement.js";
import { SpaceShip } from "./spaceship.js";

export class FuelShip extends SpaceShip {
  constructor(options) {
    super({
      ...options,
      role: "fuel",
      name: options.name ?? "G0683",
      fuelCapacity: options.fuelCapacity ?? GAME_CONFIG.rescue.sourceFuelCapacity,
      fuel: options.fuel ?? GAME_CONFIG.rescue.sourceFuel,
    });
  }

  update(delta, input, bounds, particles, sensitivity = 1) {
    this.collisionCooldown = Math.max(0, this.collisionCooldown - delta);
    const movement = updateMovement(this, input, delta, bounds, sensitivity);
    this.updateAnimation(delta, movement.thrusting ? 1 : 0, movement.reversing ? 1 : 0);
    if (movement.thrusting || movement.reversing) {
      particles.emitExhaust(this, delta, movement.reversing);
    }
    return Math.hypot(this.vx, this.vy) / GAME_CONFIG.physics.maxSpeed;
  }
}