import { GAME_CONFIG } from "../js/config.js";
import { SpaceShip } from "./spaceship.js";
import { constrainToBounds, integrateVelocity } from "../systems/physics.js";

export class ReceivingShip extends SpaceShip {
  constructor(options) {
    super({
      ...options,
      role: "receiver",
      name: options.name ?? "ATLAS-04",
      fuelCapacity: options.fuelCapacity ?? GAME_CONFIG.rescue.receiverFuelCapacity,
      fuel: options.fuel ?? GAME_CONFIG.rescue.receiverFuel,
    });
    this.initialFuel = this.fuel;
    this.requiredFuel = Math.max(0, options.requiredFuel ?? GAME_CONFIG.rescue.requiredFuel);
    const defaultTarget = Math.min(this.fuelCapacity, this.initialFuel + this.requiredFuel);
    this.targetFuel = Math.min(this.fuelCapacity, options.targetFuel ?? defaultTarget);
    this.transferred = 0;
    this.rescued = false;
  }

  update(delta, bounds) {
    this.collisionCooldown = Math.max(0, this.collisionCooldown - delta);
    this.vx *= Math.exp(-GAME_CONFIG.physics.receiverDriftDrag * delta);
    this.vy *= Math.exp(-GAME_CONFIG.physics.receiverDriftDrag * delta);
    integrateVelocity(this, delta, GAME_CONFIG.physics.receiverMaxDriftSpeed);
    constrainToBounds(this, bounds.width, bounds.height, GAME_CONFIG.physics.boundaryMargin);
    this.updateAnimation(delta);
  }
}
