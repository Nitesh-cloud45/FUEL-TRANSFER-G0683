export class FlightHud {
  constructor(root) {
    this.root = root;
    this.speedValue = root.querySelector("#speed-value");
    this.speedBar = root.querySelector("#speed-bar");
  }

  update(ship, maxSpeed) {
    const speed = Math.min(Math.hypot(ship.vx, ship.vy), maxSpeed);
    this.speedValue.textContent = Math.round(speed).toString().padStart(3, "0");
    this.speedBar.style.width = `${(speed / maxSpeed) * 100}%`;
  }
}