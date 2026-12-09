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
    this.sourceWarningPip = root.querySelector("#source-warning-pip");
    this.sourceFuelLabel = root.querySelector("#source-fuel-label");
    this.receiverFuelValue = root.querySelector("#receiver-fuel-value");
    this.receiverFuelAmount = root.querySelector("#receiver-fuel-amount");
    this.receiverFuelBar = root.querySelector("#receiver-fuel-bar");
    this.receiverWarningPip = root.querySelector("#receiver-warning-pip");
    this.receiverFuelLabel = root.querySelector("#receiver-fuel-label");
    this.hullValue = root.querySelector("#hull-value");
    this.distanceValue = root.querySelector("#dock-distance");
    this.alignmentValue = root.querySelector("#dock-alignment");
    this.relativeSpeedValue = root.querySelector("#dock-speed");
    this.stabilityBar = root.querySelector("#stability-bar");
    this.stabilityValue = root.querySelector("#stability-value");
    this.transferProgressBar = root.querySelector("#transfer-progress-bar");
    this.transferProgressValue = root.querySelector("#transfer-progress-value");
    this.fuelRequired = root.querySelector("#fuel-required");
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
    const sourceFuelPercent = this.updateFuelGauge(
      player,
      this.sourceFuelValue,
      this.sourceFuelAmount,
      this.sourceFuelBar,
    );
    const receiverFuelPercent = this.updateFuelGauge(
      receiver,
      this.receiverFuelValue,
      this.receiverFuelAmount,
      this.receiverFuelBar,
    );
    this.sourceWarningPip.hidden = sourceFuelPercent > 20;
    this.sourceFuelLabel.textContent = sourceFuelPercent <= 20 ? "LOW FUEL" : "SUPPLY";
    this.receiverWarningPip.hidden = receiverFuelPercent > 20;
    this.receiverFuelLabel.textContent = receiverFuelPercent <= 20
      ? "ATLAS-04 · CRITICAL"
      : receiverFuelPercent <= 50 ? "ATLAS-04 · LOW FUEL" : "ATLAS-04 · READY";
    this.hullValue.textContent = `${Math.ceil(player.hull)}%`;

    const metrics = measureRescueAlignment(player, receiver);
    const alignment = Math.round(metrics.alignment * 57.3);
    const stability = measureTransferStability(metrics, GAME_CONFIG.rescue);
    const readiness = getDockingReadiness(metrics, GAME_CONFIG.rescue);
    this.distanceValue.textContent = `${Math.round(metrics.distance)} m`;
    this.alignmentValue.textContent = `${alignment}°`;
    this.relativeSpeedValue.textContent = `${Math.round(metrics.relativeSpeed)} m/s`;
    this.stabilityBar.style.width = `${Math.round(stability.overall * 100)}%`;
    const stabilityPercent = Math.round(stability.overall * 100);
    this.stabilityValue.textContent = `${stabilityPercent}%`;
    this.stabilityBar.parentElement.setAttribute("aria-valuenow", stabilityPercent.toString());
    this.connectionCard.classList.toggle(
      "connection-card--stress",
      docking.status === "connected" && stability.overall < GAME_CONFIG.rescue.minTransferStability + 0.12,
    );
    const transferPercent = Math.min(100, Math.round(
      (transfer.transferred / GAME_CONFIG.rescue.requiredFuel) * 100,
    ));
    this.transferProgressBar.style.width = `${transferPercent}%`;
    this.transferProgressBar.parentElement.setAttribute("aria-valuenow", transferPercent.toString());
    this.transferProgressValue.textContent = `${transferPercent}% · ${transfer.transferred.toFixed(1)} u`;
    this.fuelRequired.textContent = transfer.completed
      ? "DELIVERY COMPLETE"
      : `${Math.max(0, GAME_CONFIG.rescue.requiredFuel - transfer.transferred).toFixed(1)} u TO GOAL`;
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
      : disconnecting
        ? docking.deliveryComplete ? "SUPPLY TRANSFERRED" : "SAFE RELEASE IN PROGRESS"
        : "RESCUE STRANDED SHIP";
    this.status.textContent = docking.feedbackTimer > 0
      ? docking.feedback
      : connected
        ? transfer.state === "unstable"
          ? "CONNECTION STRESSED · STABILIZE TO TRANSFER"
          : transfer.state === "empty"
            ? "SUPPLY DEPLETED · RESCUE INCOMPLETE"
            : transfer.state === "receiver-full"
              ? "RECEIVER CAPACITY REACHED"
              : transfer.active
                ? `TRANSFERRING ${transferPercent}% · HOLD F · MAINTAIN STABILITY`
                : "HOLD F TO TRANSFER · E TO DISCONNECT"
        : disconnecting
          ? (docking.deliveryComplete ? "FUEL DELIVERED · SAFE RELEASE" : "TRANSFER PAUSED · SAFE RELEASE")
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
    return percentage;
  }
}