import { GAME_CONFIG } from "./config.js";
import { Game } from "./game.js";
import { FlightHud } from "../ui/hud.js";
import { MainMenu } from "../ui/mainMenu.js";
import { TutorialGuide } from "../ui/tutorialGuide.js";

function showError(error) {
  console.error(error);
  const alert = document.querySelector("#game-error");
  alert.textContent = `Flight systems error: ${error.message || "An unexpected error occurred."} Refresh the page to try again.`;
  alert.hidden = false;
}

function initialize() {
  const canvas = document.querySelector("#game-canvas");
  if (!(canvas instanceof HTMLCanvasElement)) {
    throw new Error("The game canvas is missing from the page.");
  }
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) throw new Error("This browser could not create a 2D canvas context.");

  const hud = new FlightHud(document.querySelector("#flight-hud"));
  const game = new Game(canvas, context, showError);
  const menu = new MainMenu(game, hud);
  const tutorial = new TutorialGuide(document.querySelector("#tutorial-guide"), game);
  const unlockAudio = () => game.audio.unlock();
  window.addEventListener("pointerdown", unlockAudio);
  window.addEventListener("keydown", unlockAudio);
  document.querySelector("#connect-button").addEventListener("click", () => game.interact());
  game.onUpdate = (activeGame) => {
    if (game.state.current === GAME_CONFIG.states.PLAYING) {
      hud.update(activeGame);
    }
    tutorial.update();
  };
  game.state.set(GAME_CONFIG.states.MENU);
  game.start();

  window.addEventListener("error", (event) => {
    if (event.error) showError(event.error);
  });
  window.addEventListener("unhandledrejection", (event) => {
    showError(event.reason instanceof Error ? event.reason : new Error(String(event.reason)));
  });

  game.state.subscribe((state) => {
    if (state === GAME_CONFIG.states.MENU) hud.update(game);
  });

  window.addEventListener("pagehide", () => {
    menu.destroy();
    tutorial.destroy();
    game.destroy();
  }, { once: true });
}

try {
  initialize();
} catch (error) {
  showError(error);
}