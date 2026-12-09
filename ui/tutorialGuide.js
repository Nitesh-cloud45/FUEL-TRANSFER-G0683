import { GAME_CONFIG } from "../js/config.js";
import { getDockingReadiness } from "../systems/docking.js";
import { measureRescueAlignment } from "../systems/stability.js";

const STEPS = [
  {
    title: "ROTATE YOUR SHIP",
    copy: "Tap A / D or the arrow keys to turn the G0683 toward the receiver.",
    complete: (game) => game.tutorialFlags.rotated,
  },
  {
    title: "THRUST, THEN BRAKE",
    copy: "Build momentum with W / Up, then use Space to settle your approach.",
    complete: (game) => game.tutorialFlags.thrust && game.tutorialFlags.brake,
  },
  {
    title: "ALIGN THE PORT",
    copy: "Bring the nose connector to the blue port. Match its angle and reduce relative speed until READY TO CONNECT appears.",
    complete: (game) => getDockingReadiness(
      measureRescueAlignment(game.player, game.receiver),
      game.rescueConfig,
    ).ready,
  },
  {
    title: "CONNECT THE FUEL LINE",
    copy: "Press E only when the HUD says READY TO CONNECT. The ships will not snap together.",
    complete: (game) => game.docking.status === "connected",
  },
  {
    title: "TRANSFER AND COMPLETE",
    copy: "Hold F to send fuel. Keep the line stable until the full rescue is delivered.",
    complete: (game) => game.state.current === GAME_CONFIG.states.VICTORY,
  },
];

export class TutorialGuide {
  constructor(root, game) {
    this.root = root;
    this.game = game;
    this.stepCount = root.querySelector("#tutorial-step-count");
    this.title = root.querySelector("#tutorial-step-title");
    this.copy = root.querySelector("#tutorial-step-copy");
    this.onExit = () => game.returnToMenu();
    root.querySelector("#tutorial-exit-button").addEventListener("click", this.onExit);
    this.step = 0;
    this.runId = game.tutorialRunId;
  }

  update() {
    if (this.runId !== this.game.tutorialRunId) {
      this.runId = this.game.tutorialRunId;
      this.step = 0;
    }
    if (!this.game.tutorialMode || this.game.state.current !== GAME_CONFIG.states.PLAYING) {
      this.root.hidden = true;
      return;
    }

    while (this.step < STEPS.length - 1 && STEPS[this.step].complete(this.game)) {
      this.step += 1;
    }
    this.root.hidden = false;
    this.stepCount.textContent = `STEP ${this.step + 1} / ${STEPS.length}`;
    this.title.textContent = STEPS[this.step].title;
    this.copy.textContent = STEPS[this.step].copy;
  }

  destroy() {
    this.root.querySelector("#tutorial-exit-button").removeEventListener("click", this.onExit);
  }
}
