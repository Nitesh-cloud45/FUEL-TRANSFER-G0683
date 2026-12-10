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
    this.muteButton = document.querySelector("#mute-button");
    this.stateTitle = document.querySelector("#result-title");
    this.resultCopy = document.querySelector("#result-copy");
    this.nextLevelButton = document.querySelector("#next-level-button");
    this.levelFooter = document.querySelector("#level-footer");
    this.levelGrid = document.querySelector("#level-grid");
    this.sensitivityInput = document.querySelector("#sensitivity-setting");
    this.sensitivityValue = document.querySelector("#sensitivity-value");
    this.volumeInput = document.querySelector("#volume-setting");
    this.volumeValue = document.querySelector("#volume-value");
    this.muteInput = document.querySelector("#mute-setting");
    this.musicInput = document.querySelector("#music-setting");
    this.reducedMotionInput = document.querySelector("#reduced-motion-setting");
    this.settingsStatus = document.querySelector("#settings-saved");
    this.settings = loadSettings();
    this.game.updateSettings(this.settings);
    this.game.onToggleMute = () => this.toggleMute();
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
    this.muteButton.addEventListener("click", () => this.toggleMute());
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
    this.volumeInput.addEventListener("input", () => this.updateSettingsFromForm());
    this.muteInput.addEventListener("change", () => this.updateSettingsFromForm());
    this.musicInput.addEventListener("change", () => this.updateSettingsFromForm());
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
      const bestScore = this.levelManager.progress.scores[level.id];
      const card = document.createElement("button");
      card.type = "button";
      card.className = "level-card";
      card.dataset.level = level.id.toString();
      card.disabled = !unlocked;
      card.setAttribute("aria-label", `Level ${level.id}: ${level.name}${unlocked ? "" : ", locked"}`);
      const status = completed
        ? `CLEARED${bestScore ? ` · ${bestScore}` : ""}`
        : unlocked ? "READY" : "LOCKED";
      const portPct = Math.round((level.dockingScale ?? 1) * 100);
      card.innerHTML = `<span class="level-card-index">0${level.id} · ${portPct}% PORT</span><strong></strong><span class="level-card-status"></span>`;
      card.querySelector("strong").textContent = level.name;
      card.querySelector(".level-card-status").textContent = status;
      this.levelGrid.append(card);
    }
  }

  toggleMute() {
    this.settings = {
      ...this.settings,
      muted: !this.settings.muted,
    };
    this.game.updateSettings(this.settings);
    saveSettings(this.settings);
    this.updateSettingsForm();
  }

  updateSettingsForm() {
    this.sensitivityInput.value = Math.round(this.settings.sensitivity * 100).toString();
    this.sensitivityValue.value = `${this.sensitivityInput.value}%`;
    this.sensitivityValue.textContent = this.sensitivityValue.value;
    this.volumeInput.value = Math.round(this.settings.volume * 100).toString();
    this.volumeValue.value = `${this.volumeInput.value}%`;
    this.volumeValue.textContent = this.volumeValue.value;
    this.muteInput.checked = this.settings.muted;
    this.musicInput.checked = this.settings.musicEnabled;
    this.reducedMotionInput.checked = this.settings.reducedMotion;
    this.muteButton.textContent = this.settings.muted ? "MUTED" : "SFX ON";
    this.muteButton.setAttribute("aria-pressed", this.settings.muted ? "true" : "false");
    this.muteButton.classList.toggle("icon-button--muted", this.settings.muted);
  }

  updateSettingsFromForm() {
    this.settings = {
      sensitivity: Number(this.sensitivityInput.value) / 100,
      volume: Number(this.volumeInput.value) / 100,
      muted: this.muteInput.checked,
      musicEnabled: this.musicInput.checked,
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
      const nextUnlocked = this.levelManager.isUnlocked(this.game.level.id + 1);
      const isFinal = this.game.level.id === this.levelManager.levels.length;
      this.stateTitle.innerHTML = isFinal ? "CAMPAIGN <span>COMPLETE</span>" : "MISSION <span>COMPLETE</span>";
      this.resultCopy.textContent = isFinal
        ? `All 5 rescue corridors cleared · ${this.game.level.name} · final score ${this.game.score}`
        : `${this.game.receivers.length} ship(s) rescued · ${this.game.level.name} · score ${this.game.score}`;
      this.nextLevelButton.hidden = !nextUnlocked;
    } else if (state === states.GAME_OVER) {
      this.stateTitle.innerHTML = "RESCUE <span>FAILED</span>";
      if (this.game.gameOverReason === "fuel") {
        this.resultCopy.textContent = `${this.game.player.name} supply depleted before completing the fuel rescue.`;
      } else {
        const destroyedReceiver = this.game.receivers.find((ship) => ship.hull <= 0);
        const destroyedShip = this.game.player.hull <= 0
          ? this.game.player.name
          : (destroyedReceiver?.name ?? this.game.receiver?.name ?? "ATLAS-04");
        this.resultCopy.textContent = `${destroyedShip} hull depleted after ${this.game.collisions} dangerous collision(s).`;
      }
      this.nextLevelButton.hidden = true;
    }
  }

  destroy() {
    this.unsubscribe();
  }
}