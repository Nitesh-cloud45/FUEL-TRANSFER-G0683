import { GAME_CONFIG } from "../js/config.js";
import { SpaceShip } from "./spaceship.js";

export class ReceivingShip extends SpaceShip {
  constructor(options) {
    super({
      ...options,
      role: "receiver",
      name: options.name ?? "ATLAS-04",
      fuelCapacity: GAME_CONFIG.rescue.receiverFuelCapacity,
      fuel: GAME_CONFIG.rescue.receiverFuel,
    });
  }

  update(delta) {
    this.updateAnimation(delta);
  }
}
