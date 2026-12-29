import { Game } from "./core/Game.js";

const canvas = document.getElementById("game-canvas");

if (!canvas) {
  throw new Error("Could not find #game-canvas element.");
}

const game = new Game(canvas);
game.start();
