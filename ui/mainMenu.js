import { GAME_CONFIG } from "../js/config.js";

export class MainMenu {
  constructor(game, hud) {
    this.game = game;
    this.hud = hud;
    this.startScreen = document.querySelector("#start-screen");
    this.pauseScreen = document.querySelector("#pause-screen");
    this.resultScreen = document.querySelector("#result-screen");
    this.pauseButton = document.querySelector("#pause-button");
    this.stateTitle = document.querySelector("#result-title");
    this.resultCopy = document.querySelector("#result-copy");

    document.querySelector("#play-button").addEventListener("click", () => game.beginFlight());
    this.pauseButton.addEventListener("click", () => game.pause());
    document.querySelector("#resume-button").addEventListener("click", () => game.resume());
    document.querySelector("#menu-button").addEventListener("click", () => game.returnToMenu());
    document.querySelector("#retry-button").addEventListener("click", () => game.beginFlight());
    document.querySelector("#result-menu-button").addEventListener("click", () => game.returnToMenu());
    this.unsubscribe = game.state.subscribe((state) => this.render(state));
    this.render(game.state.current);
  }

  render(state) {
    const states = GAME_CONFIG.states;
    this.startScreen.hidden = state !== states.MENU;
    this.pauseScreen.hidden = state !== states.PAUSED;
    this.resultScreen.hidden = state !== states.VICTORY && state !== states.GAME_OVER;
    this.hud.root.hidden = state !== states.PLAYING;
    this.pauseButton.hidden = state !== states.PLAYING;

    if (state === states.VICTORY) {
      this.stateTitle.innerHTML = "MISSION <span>COMPLETE</span>";
      this.resultCopy.textContent = `ATLAS-04 rescued · ${Math.ceil(this.game.receiver.fuel)}% receiver fuel · score ${this.game.score}`;
    } else if (state === states.GAME_OVER) {
      const destroyedShip = this.game.player.hull <= 0 ? "G0683" : "ATLAS-04";
      this.stateTitle.innerHTML = "RESCUE <span>FAILED</span>";
      this.resultCopy.textContent = `${destroyedShip} hull depleted after ${this.game.collisions} dangerous collision(s).`;
    }
  }

  destroy() {
    this.unsubscribe();
  }
}