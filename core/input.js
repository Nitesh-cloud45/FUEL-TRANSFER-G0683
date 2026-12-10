const GAMEPLAY_KEYS = new Set([
  "KeyW", "KeyA", "KeyS", "KeyD",
  "KeyF", "KeyQ", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight",
  "Space", "Escape", "KeyP", "KeyR", "KeyE", "KeyM",
]);

export class InputController {
  constructor(target = window) {
    this.target = target;
    this.down = new Set();
    this.justPressed = new Set();
    this.gameplayActive = false;
    this.onKeyDown = this.handleKeyDown.bind(this);
    this.onKeyUp = this.handleKeyUp.bind(this);
    this.onBlur = this.clear.bind(this);
    target.addEventListener("keydown", this.onKeyDown);
    target.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", this.onBlur);
  }

  handleKeyDown(event) {
    if (!GAMEPLAY_KEYS.has(event.code)) return;
    if (event.code === "Space" && !this.gameplayActive && event.target instanceof HTMLElement) {
      const onControl = event.target.closest("button, input, select, textarea");
      if (onControl) return;
    }
    event.preventDefault();
    if (!this.down.has(event.code)) this.justPressed.add(event.code);
    this.down.add(event.code);
  }

  handleKeyUp(event) {
    if (!GAMEPLAY_KEYS.has(event.code)) return;
    event.preventDefault();
    this.down.delete(event.code);
  }

  isDown(...codes) {
    return codes.some((code) => this.down.has(code));
  }

  consumePressed(code) {
    const pressed = this.justPressed.has(code);
    this.justPressed.delete(code);
    return pressed;
  }

  clear() {
    this.down.clear();
    this.justPressed.clear();
  }

  setGameplayActive(active) {
    this.gameplayActive = active;
  }

  destroy() {
    this.target.removeEventListener("keydown", this.onKeyDown);
    this.target.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("blur", this.onBlur);
    this.clear();
  }
}