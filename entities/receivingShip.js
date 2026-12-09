import { SpaceShip } from "./spaceship.js";

export class ReceivingShip extends SpaceShip {
  constructor(options) {
    super({ ...options, role: "receiver", name: options.name ?? "ATLAS-04" });
    this.fuel = 12;
  }

  update(delta) {
    this.updateAnimation(delta);
  }
}
