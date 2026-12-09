import { GAME_CONFIG } from "../js/config.js";

export class FuelTransferSystem {
  constructor(limits = GAME_CONFIG.rescue) {
    this.limits = limits;
    this.transferred = 0;
    this.completed = false;
    this.active = false;
    this.state = "idle";
    this.flowParticles = [];
    this.emissionCarry = 0;
  }

  syncWithReceiver(receiver) {
    this.transferred = receiver?.transferred ?? 0;
    this.completed = Boolean(receiver?.rescued);
  }

  clearParticles() {
    this.flowParticles.length = 0;
    this.emissionCarry = 0;
  }

  update(delta, player, receiver, docking, requested, stability) {
    const rescue = this.limits;
    this.active = false;

    if (!receiver) {
      this.transferred = 0;
      this.completed = false;
      this.state = "idle";
      this.updateParticles(delta);
      return false;
    }

    const requiredFuel = receiver.requiredFuel ?? rescue.requiredFuel;
    const targetFuel = receiver.targetFuel ?? Math.min(receiver.fuelCapacity, rescue.receiverTargetFuel);
    this.syncWithReceiver(receiver);

    if (receiver.rescued) {
      this.state = "complete";
      this.updateParticles(delta);
      return true;
    }

    if (docking.status !== "connected" || docking.connectedReceiver !== receiver) {
      this.state = "disconnected";
      this.updateParticles(delta);
      return false;
    }

    if (!requested) {
      this.state = "waiting";
      this.updateParticles(delta);
      return false;
    }

    if (stability < rescue.minTransferStability) {
      this.state = "unstable";
      this.updateParticles(delta);
      return false;
    }

    if (player.fuel <= 0) {
      this.state = "empty";
      this.updateParticles(delta);
      return false;
    }

    const remaining = Math.min(
      requiredFuel - receiver.transferred,
      targetFuel - receiver.fuel,
      receiver.fuelCapacity - receiver.fuel,
    );
    if (remaining <= 0.0001) {
      if (receiver.transferred >= requiredFuel - 0.01) {
        receiver.transferred = requiredFuel;
        receiver.rescued = true;
        this.syncWithReceiver(receiver);
        this.state = "complete";
        docking.finishTransfer();
        this.updateParticles(delta);
        return true;
      }
      this.state = "receiver-full";
      this.updateParticles(delta);
      return false;
    }

    const amount = Math.min(remaining, rescue.transferRate * delta, player.fuel);
    if (amount > 0) {
      receiver.transferred = Math.min(requiredFuel, receiver.transferred + amount);
      player.fuel = Math.max(0, player.fuel - amount);
      receiver.fuel = Math.min(receiver.fuelCapacity, targetFuel, receiver.fuel + amount);
      this.transferred = receiver.transferred;
      this.active = true;
      this.state = "transferring";
      this.emitParticles(delta);
    } else {
      this.state = "receiver-full";
    }
    this.updateParticles(delta);

    if (receiver.transferred >= requiredFuel - 0.001) {
      receiver.transferred = requiredFuel;
      receiver.rescued = true;
      this.syncWithReceiver(receiver);
      this.active = false;
      this.state = "complete";
      docking.finishTransfer();
      return true;
    }
    return false;
  }

  emitParticles(delta) {
    this.emissionCarry += delta * 60;
    const count = Math.floor(this.emissionCarry);
    this.emissionCarry -= count;
    for (let index = 0; index < count; index += 1) {
      if (this.flowParticles.length >= 90) this.flowParticles.shift();
      this.flowParticles.push({
        progress: Math.random() * 0.12,
        speed: 0.55 + Math.random() * 0.45,
        offset: (Math.random() - 0.5) * 7,
        size: 1.4 + Math.random() * 2.2,
      });
    }
  }

  updateParticles(delta) {
    for (let index = this.flowParticles.length - 1; index >= 0; index -= 1) {
      const particle = this.flowParticles[index];
      particle.progress += particle.speed * delta;
      if (particle.progress > 1) this.flowParticles.splice(index, 1);
    }
  }

  render(context, start, end) {
    if (this.flowParticles.length === 0) return;
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    for (const particle of this.flowParticles) {
      const progress = particle.progress;
      const x = start.x + dx * progress;
      const y = start.y + dy * progress + Math.sin(progress * Math.PI) * particle.offset;
      const alpha = Math.min(1, (1 - progress) * 2.5);
      context.globalAlpha = alpha;
      context.fillStyle = progress > 0.78 ? "#caffb0" : "#7ffbff";
      context.shadowBlur = 10;
      context.shadowColor = "#65f5ff";
      context.beginPath();
      context.arc(x, y, particle.size, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
    context.shadowBlur = 0;
  }

  reset() {
    this.transferred = 0;
    this.completed = false;
    this.active = false;
    this.state = "idle";
    this.flowParticles.length = 0;
    this.emissionCarry = 0;
  }
}