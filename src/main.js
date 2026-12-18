import { CONFIG } from "./config.js";
import { Player } from "./entities/player.js";
import { LEVELS } from "./levels.js";
import {
  checkCloakPickups,
  getActiveShadows,
  getCollidableWalls,
  interactWithNearbySwitch,
  isPlayerDetected,
  parseLevel,
  renderLevel,
  updateSuspicion,
} from "./systems/stealth.js";

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

const hudEl = document.getElementById("hud");
const hudLevelEl = document.getElementById("hud-level");
const hudTimerEl = document.getElementById("hud-timer");
const hudResourcesEl = document.getElementById("hud-resources");
const hudScoreEl = document.getElementById("hud-score");
const hudSuspicionEl = document.getElementById("hud-suspicion");

const overlays = {
  [CONFIG.STATES.MENU]: document.getElementById("overlay-menu"),
  [CONFIG.STATES.PAUSED]: document.getElementById("overlay-pause"),
  [CONFIG.STATES.LEVEL_COMPLETE]: document.getElementById("overlay-level-complete"),
  [CONFIG.STATES.GAME_OVER]: document.getElementById("overlay-game-over"),
  [CONFIG.STATES.VICTORY]: document.getElementById("overlay-victory"),
};

const keys = new Set();
const player = new Player(80, 80);
let currentLevel = parseLevel(LEVELS[0]);

const gameState = {
  current: CONFIG.STATES.MENU,
  levelIndex: 0,
  timerSeconds: 0,
  resources: 0,
  score: 0,
  suspicion: 0,
  lastTimestamp: 0,
};

function setState(nextState) {
  gameState.current = nextState;

  Object.entries(overlays).forEach(([state, el]) => {
    el.classList.toggle("active", state === nextState);
  });

  const showHud = nextState !== CONFIG.STATES.MENU;
  hudEl.classList.toggle("hidden", !showHud);
  syncHud();
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function syncHud() {
  hudLevelEl.textContent = `${String(gameState.levelIndex + 1).padStart(2, "0")} / ${String(CONFIG.TOTAL_LEVELS).padStart(2, "0")}`;
  hudTimerEl.textContent = formatTime(gameState.timerSeconds);
  hudResourcesEl.textContent = String(gameState.resources).padStart(2, "0");
  hudScoreEl.textContent = String(gameState.score).padStart(4, "0");
  hudSuspicionEl.style.width = `${Math.min(100, Math.max(0, gameState.suspicion))}%`;
}

function resizeCanvas() {
  canvas.width = CONFIG.CANVAS_WIDTH;
  canvas.height = CONFIG.CANVAS_HEIGHT;
}

function update(dt) {
  if (gameState.current !== CONFIG.STATES.PLAYING) {
    return;
  }
  player.update(dt, keys, getCollidableWalls(currentLevel));
  player.updateCloak(dt);
  checkCloakPickups(player, currentLevel.pickups);
  gameState.resources = player.cloakCharges;

  for (const guard of currentLevel.guards) {
    guard.update(dt);
  }

  const detected = isPlayerDetected(player, currentLevel.guards, getActiveShadows(currentLevel));
  gameState.suspicion = updateSuspicion(gameState.suspicion, detected, dt);
  syncHud();

  if (gameState.suspicion >= 100) {
    setState(CONFIG.STATES.GAME_OVER);
  }
}

function render() {
  ctx.fillStyle = CONFIG.COLORS.BACKGROUND;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle tactical grid backdrop
  ctx.strokeStyle = CONFIG.COLORS.GRID_LINE;
  ctx.lineWidth = 1;
  for (let x = 0; x <= canvas.width; x += CONFIG.TILE_SIZE) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y <= canvas.height; y += CONFIG.TILE_SIZE) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  if (gameState.current !== CONFIG.STATES.MENU) {
    renderLevel(ctx, currentLevel, player);
    for (const guard of currentLevel.guards) {
      guard.render(ctx);
    }
    player.render(ctx);
  }
}

function gameLoop(timestamp) {
  const dt = gameState.lastTimestamp ? (timestamp - gameState.lastTimestamp) / 1000 : 0;
  gameState.lastTimestamp = timestamp;

  update(dt);
  render();

  requestAnimationFrame(gameLoop);
}

function loadLevel(index) {
  currentLevel = parseLevel(LEVELS[index]);
  gameState.resources = currentLevel.cloakCharges;
  gameState.timerSeconds = 0;
  gameState.suspicion = 0;
  player.reset(currentLevel.spawn.x, currentLevel.spawn.y, currentLevel.cloakCharges);
}

function startNewGame() {
  gameState.levelIndex = 0;
  gameState.score = 0;
  loadLevel(0);
  setState(CONFIG.STATES.PLAYING);
}

function restartSector() {
  loadLevel(gameState.levelIndex);
  setState(CONFIG.STATES.PLAYING);
}

function bindEvents() {
  document.getElementById("btn-start").addEventListener("click", startNewGame);

  document.getElementById("btn-pause").addEventListener("click", () => {
    if (gameState.current === CONFIG.STATES.PLAYING) {
      setState(CONFIG.STATES.PAUSED);
    }
  });

  document.getElementById("btn-resume").addEventListener("click", () => {
    if (gameState.current === CONFIG.STATES.PAUSED) {
      setState(CONFIG.STATES.PLAYING);
    }
  });

  document.getElementById("btn-restart-pause").addEventListener("click", restartSector);

  document.getElementById("btn-quit").addEventListener("click", () => {
    setState(CONFIG.STATES.MENU);
  });

  document.getElementById("btn-retry").addEventListener("click", restartSector);

  document.getElementById("btn-menu-gameover").addEventListener("click", () => {
    setState(CONFIG.STATES.MENU);
  });

  document.getElementById("btn-next-level").addEventListener("click", () => {
    if (gameState.levelIndex + 1 < CONFIG.TOTAL_LEVELS) {
      gameState.levelIndex += 1;
      restartSector();
    } else {
      setState(CONFIG.STATES.VICTORY);
    }
  });

  document.getElementById("btn-play-again").addEventListener("click", startNewGame);

  document.getElementById("btn-menu-victory").addEventListener("click", () => {
    setState(CONFIG.STATES.MENU);
  });

  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    keys.add(key);

    if (key === "p" || event.key === "Escape") {
      if (gameState.current === CONFIG.STATES.PLAYING) {
        setState(CONFIG.STATES.PAUSED);
      } else if (gameState.current === CONFIG.STATES.PAUSED) {
        setState(CONFIG.STATES.PLAYING);
      }
      return;
    }

    if (key === "r") {
      if (
        gameState.current === CONFIG.STATES.PLAYING ||
        gameState.current === CONFIG.STATES.PAUSED ||
        gameState.current === CONFIG.STATES.GAME_OVER
      ) {
        restartSector();
      }
      return;
    }

    if (key === "e" && gameState.current === CONFIG.STATES.PLAYING) {
      interactWithNearbySwitch(player, currentLevel);
      return;
    }

    if (event.code === "Space" && gameState.current === CONFIG.STATES.PLAYING) {
      event.preventDefault();
      if (player.activateCloak()) {
        gameState.resources = player.cloakCharges;
        syncHud();
      }
      return;
    }

    if (event.key === "Enter" && gameState.current === CONFIG.STATES.MENU) {
      startNewGame();
    }
  });

  window.addEventListener("keyup", (event) => {
    keys.delete(event.key.toLowerCase());
  });

  window.addEventListener("blur", () => {
    keys.clear();
  });

  window.addEventListener("resize", resizeCanvas);
}

function init() {
  resizeCanvas();
  bindEvents();
  setState(CONFIG.STATES.MENU);
  requestAnimationFrame(gameLoop);
}

init();
