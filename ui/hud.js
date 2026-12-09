import { GAME_CONFIG } from "../js/config.js";
import { getDockingReadiness } from "../systems/docking.js";
import { measureRescueAlignment, measureTransferStability } from "../systems/stability.js";

export class FlightHud {
  constructor(root) {
    this.root = root;
    this.speedValue = root.querySelector("#speed-value");
    this.speedBar = root.querySelector("#speed-bar");
    this.sourceFuelValue = root.querySelector("#source-fuel-value");
    this.sourceFuelAmount = root.querySelector("#source-fuel-amount");
    this.sourceFuelBar = root.querySelector("#source-fuel-bar");
    this.receiverFuelValue = root.querySelector("#receiver-fuel-value");
    this.receiverFuelAmount = root.querySelector("#receiver-fuel-amount");
    this.receiverFuelBar = root.querySelector("#receiver-fuel-bar");
    this.hullValue = root.querySelector("#hull-value");
    this.distanceValue = root.querySelector("#dock-distance");
    this.alignmentValue = root.querySelector("#dock-alignment");
    this.relativeSpeedValue = root.querySelector("#dock-speed");
    this.stabilityBar = root.querySelector("#stability-bar");
    this.status = root.querySelector("#rescue-status");
    this.objective = root.querySelector("#rescue-objective");
    this.connectionCard = root.querySelector(".connection-card");
    this.connectButton = root.querySelector("#connect-button");
  }

  update(game) {
    const { player, receiver, docking, transfer, time } = game;
    const speed = Math.min(Math.hypot(player.vx, player.vy), GAME_CONFIG.physics.maxSpeed);
    this.speedValue.textContent = Math.round(speed).toString().padStart(3, "0");
    this.speedBar.style.width = `${(speed / GAME_CONFIG.physics.maxSpeed) * 100}%`;
    this.updateFuelGauge(player, this.sourceFuelValue, this.sourceFuelAmount, this.sourceFuelBar);
    this.updateFuelGauge(receiver, this.receiverFuelValue, this.receiverFuelAmount, this.receiverFuelBar);
    this.hullValue.textContent = `${Math.ceil(player.hull)}%`;

    const metrics = measureRescueAlignment(player, receiver);
    const alignment = Math.round(metrics.alignment * 57.3);
    const stability = measureTransferStability(metrics, GAME_CONFIG.rescue);
    const readiness = getDockingReadiness(metrics, GAME_CONFIG.rescue);
    this.distanceValue.textContent = `${Math.round(metrics.distance)} m`;
    this.alignmentValue.textContent = `${alignment}°`;
    this.relativeSpeedValue.textContent = `${Math.round(metrics.relativeSpeed)} m/s`;
    this.stabilityBar.style.width = `${Math.round(stability.overall * 100)}%`;
    this.distanceValue.classList.toggle("metric-good", metrics.distance <= GAME_CONFIG.rescue.maxDockDistance);
    this.alignmentValue.classList.toggle("metric-good", alignment <= GAME_CONFIG.rescue.maxDockAngle * 57.3);
    this.relativeSpeedValue.classList.toggle("metric-good", metrics.relativeSpeed <= GAME_CONFIG.rescue.maxDockSpeed);
    this.distanceValue.classList.toggle("metric-warning", metrics.distance > GAME_CONFIG.rescue.maxConnectedDistance);
    this.alignmentValue.classList.toggle("metric-warning", alignment > GAME_CONFIG.rescue.maxDockAngle * 57.3);
    this.relativeSpeedValue.classList.toggle("metric-warning", metrics.relativeSpeed > GAME_CONFIG.rescue.maxConnectedSpeed);

    const connected = docking.status === "connected";
    const disconnecting = docking.status === "disconnecting";
    this.connectionCard.classList.toggle("connection-card--linked", connected || disconnecting);
    this.connectionCard.classList.toggle(
      "connection-card--error",
      docking.feedbackTimer > 0 && docking.status === "disconnected",
    );
    this.connectButton.disabled = disconnecting;
    this.connectButton.innerHTML = connected
      ? 'DISCONNECT <kbd>E</kbd>'
      : disconnecting ? "RELEASING FUEL LINE" : 'CONNECT <kbd>E</kbd>';
    this.objective.textContent = connected
      ? "FUEL LINE SECURE · HOLD STATION"
      : disconnecting ? "SUPPLY TRANSFERRED" : "RESCUE STRANDED SHIP";
    this.status.textContent = docking.feedbackTimer > 0
      ? docking.feedback
      : connected
        ? "CONNECTION ESTABLISHED · HOLD POSITION"
        : disconnecting
          ? (docking.deliveryComplete ? "Fuel delivery complete · safe release" : "Transfer paused · disconnecting")
          : readiness.message;
    this.root.dataset.distance = metrics.distance.toFixed(2);
    this.root.dataset.alignment = alignment.toString();
    this.root.dataset.relativeSpeed = metrics.relativeSpeed.toFixed(2);
    this.root.dataset.dockingState = docking.status;
    this.root.dataset.fuelDelivered = transfer.transferred.toFixed(2);
    this.root.dataset.elapsed = time.toFixed(2);
    this.root.dataset.playerX = player.x.toFixed(1);
    this.root.dataset.playerY = player.y.toFixed(1);
    this.root.dataset.playerHeading = (player.angle * 57.3).toFixed(1);
    this.root.dataset.receiverX = receiver.x.toFixed(1);
    this.root.dataset.receiverY = receiver.y.toFixed(1);
    this.root.dataset.collisions = game.collisions.toString();
  }

  updateFuelGauge(ship, value, amount, bar) {
    const percentage = ship.fuelCapacity > 0
      ? Math.max(0, Math.min(100, (ship.fuel / ship.fuelCapacity) * 100))
      : 0;
    value.textContent = Math.round(percentage).toString();
    amount.textContent = `${ship.fuel.toFixed(1)} / ${ship.fuelCapacity} u`;
    bar.style.width = `${percentage}%`;
    bar.parentElement.setAttribute("aria-valuenow", percentage.toFixed(1));
    bar.parentElement.classList.toggle("fuel-track--low", percentage <= 20);
    bar.parentElement.classList.toggle("fuel-track--medium", percentage > 20 && percentage <= 50);
    bar.parentElement.classList.toggle("fuel-track--high", percentage > 50);
  }
}