import { InputHandler } from "./input.js";
import { Player } from "./player.js";
import { Level } from "./level.js";
import { Camera } from "./camera.js";
import { Theodolite } from "./theodolite.js";

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlay-title");
const overlaySubtitle = document.getElementById("overlay-subtitle");
const startBtn = document.getElementById("start-btn");
const frescoCounter = document.getElementById("fresco-counter");
const timerDisplay = document.getElementById("timer-display");

const input = new InputHandler(canvas);
const level = new Level();
const player = new Player(level.spawn.x, level.spawn.y);
const camera = new Camera(canvas.width, canvas.height, level.width, level.height);
const theodolite = new Theodolite();

let gameState = "menu"; // "menu" | "playing" | "won"
let elapsed = 0;
let lastTime = performance.now();

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const tenths = Math.floor((seconds * 10) % 10);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${tenths}`;
}

function updateHud() {
  frescoCounter.textContent = `Frescoes: ${level.collectedCount} / ${level.totalFrescoes}`;
  timerDisplay.textContent = formatTime(elapsed);
}

function startGame() {
  level.reset();
  player.reset();
  theodolite.reset();
  camera.reset(player);
  elapsed = 0;
  gameState = "playing";
  overlay.classList.add("hidden");
  updateHud();
}

function winGame() {
  gameState = "won";
  overlayTitle.textContent = "Level 1 Complete!";
  overlaySubtitle.textContent = `You reached the destination door with ${level.collectedCount} / ${level.totalFrescoes} frescoes in ${formatTime(elapsed)}.`;
  startBtn.textContent = "Play Again";
  overlay.classList.remove("hidden");
}

startBtn.addEventListener("click", startGame);

function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (gameState === "playing") {
    elapsed += dt;

    if (input.wasPressed("KeyR")) {
      startGame();
    } else {
      const activePlatforms = level.getActivePlatforms();
      const allPlatforms = [...activePlatforms, ...theodolite.getBridgeColliders()];
      player.update(dt, input, allPlatforms);
      camera.follow(player, dt);
      theodolite.update(dt, player, input, camera, activePlatforms, level.frescoes);

      // Respawn if fallen into a chasm
      if (player.y > level.height + 100) {
        player.reset();
        camera.reset(player);
      }

      const { reachedGoal, hitPlaster } = level.update(player, dt);
      updateHud();

      if (hitPlaster) {
        player.reset();
        camera.reset(player);
      } else if (reachedGoal) {
        winGame();
      }
    }
  } else if (input.wasAnyPressed(["Enter", "Space"])) {
    startGame();
  }

  // Render
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  level.draw(ctx, camera, now / 1000);
  player.draw(ctx, camera);
  if (gameState === "playing") {
    theodolite.draw(ctx, camera, input);
  }

  input.endFrame();
  requestAnimationFrame(loop);
}

camera.reset(player);
updateHud();
requestAnimationFrame(loop);
