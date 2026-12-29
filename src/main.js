import { InputHandler } from "./input.js";
import { Player } from "./player.js";
import { Level } from "./level.js";
import { Camera } from "./camera.js";
import { Theodolite } from "./theodolite.js";
import { sound } from "./sound.js";

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

const overlay = document.getElementById("overlay");
const overlayCard = overlay.querySelector(".overlay-card");
const overlayTitle = document.getElementById("overlay-title");
const overlaySubtitle = document.getElementById("overlay-subtitle");
const startBtn = document.getElementById("start-btn");
const instructionsBtn = document.getElementById("instructions-btn");
const backBtn = document.getElementById("back-btn");
const menuPanel = document.getElementById("menu-panel");
const instructionsPanel = document.getElementById("instructions-panel");
const endPanel = document.getElementById("end-panel");
const endStats = document.getElementById("end-stats");
const nextLevelBtn = document.getElementById("next-level-btn");
const restartBtn = document.getElementById("restart-btn");
const mainMenuBtn = document.getElementById("main-menu-btn");
const lvl1Btn = document.getElementById("lvl1-btn");
const lvl2Btn = document.getElementById("lvl2-btn");
const levelDisplay = document.getElementById("level-display");
const frescoCounter = document.getElementById("fresco-counter");
const bridgeStatus = document.getElementById("bridge-status");
const playerStatus = document.getElementById("player-status");
const timerDisplay = document.getElementById("timer-display");
const hudMessage = document.getElementById("hud-message");

const input = new InputHandler(canvas);
let currentLevel = 1;
let level = new Level(currentLevel);
let player = new Player(level.spawn.x, level.spawn.y);
let camera = new Camera(canvas.width, canvas.height, level.width, level.height);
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
  levelDisplay.textContent = `Level ${currentLevel}`;
  frescoCounter.textContent = `Frescoes: ${level.collectedCount} / ${level.totalFrescoes}`;
  bridgeStatus.textContent = `Bridges: ${theodolite.bridges.length} / ${theodolite.maxBridges}`;
  timerDisplay.textContent = formatTime(elapsed);

  const onUnstable = level.platforms.some(
    (p) => p.style === "unstable" && p.state === "crumbling"
  );
  if (gameState === "won") {
    playerStatus.textContent = "Status: Complete";
  } else if (onUnstable) {
    playerStatus.textContent = "Status: Tile Crumbling!";
    hudMessage.textContent = "Move quickly! Unstable floor tiles crumble in 2 seconds.";
  } else if (theodolite.isAligned) {
    playerStatus.textContent = "Status: Laser Aligned";
    hudMessage.textContent = "Laser ALIGNED! Left-Click to build a solid laser bridge across the chasm.";
  } else {
    playerStatus.textContent = player.onGround ? "Status: Surveying" : "Status: Jumping";
    hudMessage.textContent =
      "Aim the Theodolite across a chasm until ALIGNED (green). Avoid spreading lime plaster!";
  }
}

function loadLevel(num) {
  currentLevel = num;
  level = new Level(currentLevel);
  player = new Player(level.spawn.x, level.spawn.y);
  camera = new Camera(canvas.width, canvas.height, level.width, level.height);
  theodolite.reset();
  camera.reset(player);
  updateHud();
}

function startGame() {
  level.reset();
  player.reset();
  theodolite.reset();
  camera.reset(player);
  elapsed = 0;
  gameState = "playing";
  overlayCard.classList.remove("victory", "gameover");
  overlay.classList.add("hidden");
  updateHud();
}

function showMainMenu() {
  gameState = "menu";
  overlayCard.classList.remove("victory", "gameover");
  overlayTitle.textContent = "Fresco Theodolite";
  overlaySubtitle.textContent =
    "Survey the Renaissance dome, align your Theodolite laser, and cross the chasms.";
  endPanel.classList.add("hidden");
  instructionsPanel.classList.add("hidden");
  menuPanel.classList.remove("hidden");
  overlay.classList.remove("hidden");
}

function winGame() {
  gameState = "won";
  overlayCard.classList.remove("gameover");
  overlayCard.classList.add("victory");
  menuPanel.classList.add("hidden");
  instructionsPanel.classList.add("hidden");
  endPanel.classList.remove("hidden");

  if (currentLevel === 1) {
    overlayTitle.textContent = "Level 1 Complete!";
    overlaySubtitle.textContent = "You reached the destination door safely.";
    nextLevelBtn.classList.remove("hidden");
  } else {
    overlayTitle.textContent = "All Levels Complete!";
    overlaySubtitle.textContent = "Master Surveyor! You conquered the Renaissance dome.";
    nextLevelBtn.classList.add("hidden");
  }

  endStats.innerHTML = `<span><strong>Level:</strong> ${currentLevel}</span><span><strong>Frescoes:</strong> ${level.collectedCount} / ${level.totalFrescoes}</span><span><strong>Time:</strong> ${formatTime(elapsed)}</span>`;
  overlay.classList.remove("hidden");
  updateHud();
}

function gameOver(reason) {
  sound.playFall();
  gameState = "gameover";
  overlayCard.classList.remove("victory");
  overlayCard.classList.add("gameover");
  menuPanel.classList.add("hidden");
  instructionsPanel.classList.add("hidden");
  endPanel.classList.remove("hidden");
  nextLevelBtn.classList.add("hidden");

  overlayTitle.textContent = "Game Over";
  overlaySubtitle.textContent = reason;
  endStats.innerHTML = `<span><strong>Level:</strong> ${currentLevel}</span><span><strong>Frescoes:</strong> ${level.collectedCount} / ${level.totalFrescoes}</span><span><strong>Time:</strong> ${formatTime(elapsed)}</span>`;
  overlay.classList.remove("hidden");
  updateHud();
}

startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", startGame);
mainMenuBtn.addEventListener("click", showMainMenu);
nextLevelBtn.addEventListener("click", () => {
  selectLevel(2);
  startGame();
});

instructionsBtn.addEventListener("click", () => {
  menuPanel.classList.add("hidden");
  instructionsPanel.classList.remove("hidden");
});

backBtn.addEventListener("click", () => {
  instructionsPanel.classList.add("hidden");
  menuPanel.classList.remove("hidden");
});

function selectLevel(num) {
  loadLevel(num);
  lvl1Btn.classList.toggle("active", num === 1);
  lvl2Btn.classList.toggle("active", num === 2);
}

lvl1Btn.addEventListener("click", () => selectLevel(1));
lvl2Btn.addEventListener("click", () => selectLevel(2));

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

      const activatedStands = level.decorations.filter(
        (d) => d.type === "theodolite_stand" && d.activated
      ).length;
      theodolite.maxBridges = Math.max(1, activatedStands + 1);

      theodolite.update(dt, player, input, camera, activePlatforms, level.frescoes);

      // Game over if fallen into a chasm
      if (player.y > level.height + 100) {
        gameOver("You fell into the chasm!");
      } else {
        const { reachedGoal, hitPlaster } = level.update(player, dt);
        updateHud();

        if (hitPlaster) {
          gameOver("Caught in caustic lime plaster!");
        } else if (reachedGoal) {
          winGame();
        }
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
