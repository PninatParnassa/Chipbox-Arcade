// File: js/game-snake.js
// Game 1: Pure DOM Snake on an 18x18 grid (no Canvas).
// The 3 difficulty levels (Slow, Normal, Fast) control the snake's movement speed.

const GRID_SIZE = 18;

// Speed settings for each difficulty level (lower ms = faster snake)
const SPEEDS = {
  slow:   { label: "Slow",   ms: 170, pointsPerApple: 10 },
  normal: { label: "Normal", ms: 115, pointsPerApple: 15 },
  fast:   { label: "Fast",   ms: 75,  pointsPerApple: 20 }
};

// Game state variables
let difficulty = "normal";
let running = false;
let paused = false;
let score = 0;
let apples = 0;
let seconds = 0;

let snake = [];
let dir = { x: 1, y: 0, name: "right" };
let nextDir = { x: 1, y: 0, name: "right" };
let apple = { x: 12, y: 9 };

let moveTimer = null;
let clockTimer = null;

let boardEl, overlayEl;

// Moves a DOM element to grid coordinate (x, y)
function moveToCell(el, x, y) {
  el.style.left = (x * 100 / GRID_SIZE) + "%";
  el.style.top = (y * 100 / GRID_SIZE) + "%";
}

// Updates the score, length, apples, and time boxes above the board
function updateHUD() {
  document.getElementById("hudScore").textContent = score;
  document.getElementById("hudLength").textContent = snake.length || 3;
  document.getElementById("hudApples").textContent = apples;
  document.getElementById("hudTime").textContent = seconds + "s";
}

// Draws all snake segments and the red apple directly in the DOM
function drawBoard() {
  // Remove previous dynamic pieces while keeping the overlay element
  boardEl.querySelectorAll(".snake-seg, .snake-apple").forEach(function (node) {
    node.remove();
  });

  // Draw the red apple
  const appleEl = document.createElement("div");
  appleEl.className = "snake-apple";
  moveToCell(appleEl, apple.x, apple.y);
  boardEl.appendChild(appleEl);

  // Draw each snake segment
  snake.forEach(function (part, index) {
    const seg = document.createElement("div");
    seg.className = "snake-seg";
    if (index === 0) {
      seg.classList.add("head", "dir-" + dir.name);
    } else if (index % 2 === 1) {
      seg.classList.add("alt");
    }
    moveToCell(seg, part.x, part.y);
    boardEl.appendChild(seg);
  });
}

// Places the apple on a random square that is not covered by the snake
function placeApple() {
  let x, y, onSnake;
  do {
    x = Math.floor(Math.random() * GRID_SIZE);
    y = Math.floor(Math.random() * GRID_SIZE);
    onSnake = snake.some(function (part) {
      return part.x === x && part.y === y;
    });
  } while (onSnake);

  apple = { x: x, y: y };
}

// Sets the upcoming turn direction while blocking instant 180-degree reversals
function setDirection(dx, dy, name) {
  if (!running || paused) return;
  if (dx === -dir.x && dy === -dir.y) return;
  nextDir = { x: dx, y: dy, name: name };
}

// Runs one tick of the Snake game: moves forward, checks collisions, and eats apples
function gameStep() {
  if (!running || paused) return;

  dir = nextDir;
  const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

  // Hit a wall
  if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
    gameOver();
    return;
  }

  // Hit own body
  const hitSelf = snake.some(function (part) {
    return part.x === head.x && part.y === head.y;
  });
  if (hitSelf) {
    gameOver();
    return;
  }

  snake.unshift(head);

  if (head.x === apple.x && head.y === apple.y) {
    apples += 1;
    score += SPEEDS[difficulty].pointsPerApple;
    placeApple();
  } else {
    snake.pop();
  }

  drawBoard();
  updateHUD();
}

// Starts a brand-new Snake run with the selected speed level
function startGame() {
  clearInterval(moveTimer);
  clearInterval(clockTimer);

  running = true;
  paused = false;
  score = 0;
  apples = 0;
  seconds = 0;

  dir = { x: 1, y: 0, name: "right" };
  nextDir = { x: 1, y: 0, name: "right" };
  snake = [
    { x: 9, y: 9 },
    { x: 8, y: 9 },
    { x: 7, y: 9 }
  ];

  placeApple();
  drawBoard();
  updateHUD();

  overlayEl.classList.add("hidden");
  const pauseBtn = document.getElementById("pauseBtn");
  pauseBtn.disabled = false;
  pauseBtn.textContent = "PAUSE";

  moveTimer = setInterval(gameStep, SPEEDS[difficulty].ms);
  clockTimer = setInterval(function () {
    if (running && !paused) {
      seconds += 1;
      updateHUD();
    }
  }, 1000);
}

// Pauses or resumes the active Snake run
function togglePause() {
  if (!running) return;
  paused = !paused;

  const pauseBtn = document.getElementById("pauseBtn");
  const overlayBtn = document.getElementById("overlayActionBtn");

  if (paused) {
    pauseBtn.textContent = "RESUME";
    document.getElementById("overlayTitle").textContent = "PAUSED";
    document.getElementById("overlayMessage").textContent = "PRESS P OR CLICK RESUME TO KEEP PLAYING.";
    overlayBtn.textContent = "RESUME";
    overlayBtn.onclick = togglePause;
    overlayEl.classList.remove("hidden");
  } else {
    pauseBtn.textContent = "PAUSE";
    overlayEl.classList.add("hidden");
  }
}

// Stops the game, flashes the board border, and saves the score to LocalStorage
function gameOver() {
  running = false;
  clearInterval(moveTimer);
  clearInterval(clockTimer);
  document.getElementById("pauseBtn").disabled = true;

  boardEl.classList.remove("crash-flash");
  void boardEl.offsetWidth;
  boardEl.classList.add("crash-flash");

  const unlocked = saveGameResult({
    gameId: "snake",
    gameName: "Snake",
    mode: SPEEDS[difficulty].label,
    score: score,
    outcome: "LEN " + snake.length,
    durationSec: seconds
  });

  const user = getCurrentUser();
  if (user) {
    document.getElementById("sidebarBest").textContent = user.bestScores.snake || 0;
  }

  document.getElementById("overlayTitle").textContent = "GAME OVER";
  document.getElementById("overlayMessage").textContent =
    "SCORE: " + score + " PTS  |  APPLES: " + apples + "  |  LEN: " + snake.length +
    (unlocked.length ? "  |  STICKER: " + unlocked.join(", ") : "");

  const overlayBtn = document.getElementById("overlayActionBtn");
  overlayBtn.textContent = "PLAY AGAIN";
  overlayBtn.onclick = startGame;
  overlayEl.classList.remove("hidden");
}

document.addEventListener("DOMContentLoaded", function () {
  const user = requireAuth();
  if (!user) return;

  startSessionTimer("sessionChip");
  document.getElementById("navUsername").textContent = "P1: @" + user.username;
  document.getElementById("sidebarBest").textContent = user.bestScores.snake || 0;
  document.getElementById("logoutBtn").addEventListener("click", logoutUser);

  boardEl = document.getElementById("snakeBoard");
  overlayEl = document.getElementById("arenaOverlay");

  // Speed selector switches
  const switches = document.querySelectorAll(".diff-switch");
  switches.forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (running) return;
      switches.forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      difficulty = btn.dataset.diff;
    });
  });

  document.getElementById("overlayActionBtn").onclick = startGame;
  document.getElementById("pauseBtn").addEventListener("click", togglePause);

  // Keyboard controls
  document.addEventListener("keydown", function (e) {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key) && running) {
      e.preventDefault();
    }
    if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") setDirection(0, -1, "up");
    if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") setDirection(0, 1, "down");
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") setDirection(-1, 0, "left");
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") setDirection(1, 0, "right");
    if (e.key === "p" || e.key === "P") togglePause();
  });

  // On-screen D-Pad buttons
  document.getElementById("padUp").addEventListener("click", function () { setDirection(0, -1, "up"); });
  document.getElementById("padDown").addEventListener("click", function () { setDirection(0, 1, "down"); });
  document.getElementById("padLeft").addEventListener("click", function () { setDirection(-1, 0, "left"); });
  document.getElementById("padRight").addEventListener("click", function () { setDirection(1, 0, "right"); });

  updateHUD();
});
