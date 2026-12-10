export class Camera {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.shakeTime = 0;
    this.shakeDuration = 0;
    this.shakeMagnitude = 0;
    this.shakeOffsetX = 0;
    this.shakeOffsetY = 0;
  }

  triggerShake(magnitude = 6, duration = 0.22) {
    this.shakeMagnitude = Math.max(this.shakeMagnitude, magnitude);
    this.shakeDuration = Math.max(this.shakeDuration, duration);
    this.shakeTime = this.shakeDuration;
  }

  update(delta, player, receiver, viewportWidth, viewportHeight, worldWidth, worldHeight) {
    if (worldWidth <= viewportWidth && worldHeight <= viewportHeight) {
      this.x = 0;
      this.y = 0;
    } else {
      const focusX = receiver ? player.x * 0.72 + receiver.x * 0.28 : player.x;
      const focusY = receiver ? player.y * 0.72 + receiver.y * 0.28 : player.y;
      const maxX = Math.max(0, worldWidth - viewportWidth);
      const maxY = Math.max(0, worldHeight - viewportHeight);
      const targetX = Math.max(0, Math.min(maxX, focusX - viewportWidth * 0.5));
      const targetY = Math.max(0, Math.min(maxY, focusY - viewportHeight * 0.5));
      const blend = 1 - Math.exp(-6 * delta);
      this.x += (targetX - this.x) * blend;
      this.y += (targetY - this.y) * blend;
    }

    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - delta);
      const strength = (this.shakeTime / Math.max(0.001, this.shakeDuration)) * this.shakeMagnitude;
      this.shakeOffsetX = (Math.random() - 0.5) * 2 * strength;
      this.shakeOffsetY = (Math.random() - 0.5) * 2 * strength;
      if (this.shakeTime === 0) {
        this.shakeMagnitude = 0;
        this.shakeDuration = 0;
      }
    } else {
      this.shakeOffsetX = 0;
      this.shakeOffsetY = 0;
    }
  }

  reset() {
    this.x = 0;
    this.y = 0;
    this.shakeTime = 0;
    this.shakeDuration = 0;
    this.shakeMagnitude = 0;
    this.shakeOffsetX = 0;
    this.shakeOffsetY = 0;
  }
}
