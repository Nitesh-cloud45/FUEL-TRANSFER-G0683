import { GAME_CONFIG } from "../js/config.js";
import { LevelManager } from "../levels/levelManager.js";
import { loadSettings, saveSettings } from "../utils/storage.js";

export class MainMenu {
  constructor(game, hud) {
    this.game = game;
    this.hud = hud;
    this.levelManager = new LevelManager();
    this.view = "home";
    this.startScreen = document.querySelector("#start-screen");
    this.levelSelectScreen = document.querySelector("#level-select-screen");
    this.tutorialScreen = document.querySelector("#tutorial-screen");
    this.settingsScreen = document.querySelector("#settings-screen");
    this.pauseScreen = document.querySelector("#pause-screen");
    this.resultScreen = document.querySelector("#result-screen");
    this.pauseButton = document.querySelector("#pause-button");
    this.stateTitle = document.querySelector("#result-title");
    this.resultCopy = document.querySelector("#result-copy");
    this.nextLevelButton = document.querySelector("#next-level-button");
    this.levelFooter = document.querySelector("#level-footer");
    this.levelGrid = document.querySelector("#level-grid");
    this.sensitivityInput = document.querySelector("#sensitivity-setting");
    this.sensitivityValue = document.querySelector("#sensitivity-value");
    this.reducedMotionInput = document.querySelector("#reduced-motion-setting");
    this.settingsStatus = document.querySelector("#settings-saved");
    this.settings = loadSettings();
    this.game.updateSettings(this.settings);
    this.lastRecordedResult = "";

    document.querySelector("#play-button").addEventListener("click", () => this.startLevel(this.levelManager.getContinueLevel()));
    document.querySelector("#levels-button").addEventListener("click", () => this.showView("levels"));
    document.querySelector("#tutorial-button").addEventListener("click", () => this.showView("tutorial"));
    document.querySelector("#settings-button").addEventListener("click", () => this.showView("settings"));
    document.querySelector("#tutorial-start-button").addEventListener("click", () => {
      this.view = "home";
      game.beginTraining(this.levelManager.getLevel(1));
    });
    this.pauseButton.addEventListener("click", () => game.pause());
    document.querySelector("#resume-button").addEventListener("click", () => game.resume());
    document.querySelector("#menu-button").addEventListener("click", () => this.returnToDeck());
    document.querySelector("#retry-button").addEventListener("click", () => this.startLevel(game.level));
    document.querySelector("#result-menu-button").addEventListener("click", () => this.returnToDeck());
    this.nextLevelButton.addEventListener("click", () => {
      const next = this.levelManager.getLevel(game.level.id + 1);
      if (next && this.levelManager.isUnlocked(next.id)) this.startLevel(next);
    });
    this.levelGrid.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-level]");
      if (!button || button.disabled) return;
      const level = this.levelManager.getLevel(Number(button.dataset.level));
      if (level) this.startLevel(level);
    });
    document.querySelectorAll("[data-menu-view]").forEach((button) => {
      button.addEventListener("click", () => this.showView(button.dataset.menuView));
    });
    this.sensitivityInput.addEventListener("input", () => this.updateSettingsFromForm());
    this.reducedMotionInput.addEventListener("change", () => this.updateSettingsFromForm());
    this.updateSettingsForm();
    this.unsubscribe = game.state.subscribe((state) => this.render(state));
    this.render(game.state.current);
  }

  startLevel(level) {
    this.view = "home";
    this.lastRecordedResult = "";
    this.game.beginFlight(level);
  }

  returnToDeck() {
    this.view = "home";
    this.game.returnToMenu();
  }

  showView(view) {
    this.view = view;
    if (view === "levels") this.renderLevelCards();
    this.render(this.game.state.current);
  }

  renderLevelCards() {
    this.levelGrid.replaceChildren();
    for (const level of this.levelManager.levels) {
      const unlocked = this.levelManager.isUnlocked(level.id);
      const completed = this.levelManager.progress.completedLevels.includes(level.id);
      const card = document.createElement("button");
      card.type = "button";
      card.className = "level-card";
      card.dataset.level = level.id.toString();
      card.disabled = !unlocked;
      card.setAttribute("aria-label", `Level ${level.id}: ${level.name}${unlocked ? "" : ", locked"}`);
      const status = completed ? "CLEARED" : unlocked ? "READY" : "LOCKED";
      card.innerHTML = `<span class="level-card-index">0${level.id}</span><strong></strong><span class="level-card-status"></span>`;
      card.querySelector("strong").textContent = level.name;
      card.querySelector(".level-card-status").textContent = status;
      this.levelGrid.append(card);
    }
  }

  updateSettingsForm() {
    this.sensitivityInput.value = Math.round(this.settings.sensitivity * 100).toString();
    this.sensitivityValue.value = `${this.sensitivityInput.value}%`;
    this.sensitivityValue.textContent = this.sensitivityValue.value;
    this.reducedMotionInput.checked = this.settings.reducedMotion;
  }

  updateSettingsFromForm() {
    this.settings = {
      sensitivity: Number(this.sensitivityInput.value) / 100,
      reducedMotion: this.reducedMotionInput.checked,
    };
    this.game.updateSettings(this.settings);
    const saved = saveSettings(this.settings);
    this.settingsStatus.textContent = saved
      ? "Settings saved on this device."
      : "Storage unavailable; settings apply until this page closes.";
    this.updateSettingsForm();
  }

  render(state) {
    const states = GAME_CONFIG.states;
    const onMenu = state === states.MENU;
    this.startScreen.hidden = !onMenu || this.view !== "home";
    this.levelSelectScreen.hidden = !onMenu || this.view !== "levels";
    this.tutorialScreen.hidden = !onMenu || this.view !== "tutorial";
    this.settingsScreen.hidden = !onMenu || this.view !== "settings";
    this.pauseScreen.hidden = state !== states.PAUSED;
    this.resultScreen.hidden = state !== states.VICTORY && state !== states.GAME_OVER;
    this.hud.root.hidden = state !== states.PLAYING;
    this.pauseButton.hidden = state !== states.PLAYING;
    this.levelFooter.innerHTML = `LEVEL 0${this.game.level.id} <b>—</b> ${this.game.level.name.toUpperCase()}`;
    if (onMenu && this.view === "home") {
      document.querySelector("#play-button span:first-child").textContent =
        `Continue · Level ${this.levelManager.getContinueLevel().id}`;
    }

    if (state === states.VICTORY) {
      const resultKey = `${this.game.level.id}:${this.game.score}`;
      if (this.lastRecordedResult !== resultKey) {
        this.levelManager.complete(this.game.level.id, this.game.score);
        this.lastRecordedResult = resultKey;
      }
      this.stateTitle.innerHTML = "MISSION <span>COMPLETE</span>";
      this.resultCopy.textContent = `${this.game.receivers.length} ship(s) rescued · ${this.game.level.name} · score ${this.game.score}`;
      this.nextLevelButton.hidden = !this.levelManager.isUnlocked(this.game.level.id + 1);
    } else if (state === states.GAME_OVER) {
      const destroyedReceiver = this.game.receivers.find((ship) => ship.hull <= 0);
      const destroyedShip = this.game.player.hull <= 0
        ? this.game.player.name
        : (destroyedReceiver?.name ?? this.game.receiver?.name ?? "ATLAS-04");
      this.stateTitle.innerHTML = "RESCUE <span>FAILED</span>";
      this.resultCopy.textContent = `${destroyedShip} hull depleted after ${this.game.collisions} dangerous collision(s).`;
      this.nextLevelButton.hidden = true;
    }
  }

  destroy() {
    this.unsubscribe();
  }
}