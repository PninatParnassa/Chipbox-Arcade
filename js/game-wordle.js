// File: js/game-wordle.js
// Game 2: Letter Press (Wordle-style 5-letter deduction puzzle).
// Uses pure DOM tiles and a clickable QWERTY keyboard that updates with each guess.

const WORD_LIST = [
  "APPLE", "BRAVE", "CHAIR", "CRANE", "DREAM", "EARTH", "FLAME", "GRAPE", "HOUSE", "INDEX",
  "JOKER", "KNIFE", "LASER", "MAGIC", "NIGHT", "OCEAN", "PIANO", "QUEST", "RIVER", "SNAKE",
  "TIGER", "UNITY", "VIVID", "WATER", "YOUTH", "ZEBRA", "BEACH", "CLOUD", "DANCE", "EAGLE",
  "FROST", "GIANT", "HEART", "IMAGE", "JUICE", "LEMON", "METAL", "NERVE", "OLIVE", "PEARL",
  "QUEEN", "ROBOT", "SHINE", "TRAIN", "URBAN", "VALUE", "WHEEL", "BREAD", "BRICK", "CANDY",
  "CHESS", "CLOCK", "COAST", "CROWN", "DELTA", "EMBER", "FLASH", "FOCUS", "FORGE", "FRAME",
  "FRESH", "GLOBE", "GREEN", "GUARD", "HONEY", "JEWEL", "LIGHT", "LOGIC", "LUCKY", "MANGO",
  "MAPLE", "MATCH", "MEDAL", "MELON", "MODEL", "MOTOR", "MOVIE", "MUSIC", "NORTH", "ORBIT",
  "PAINT", "PAPER", "PARTY", "PEACH", "PHONE", "PILOT", "PIXEL", "PIZZA", "PLACE", "PLANE",
  "PLANT", "PLATE", "POINT", "POWER", "PRESS", "PRIDE", "PRIME", "PRIZE", "PULSE", "RADAR",
  "RADIO", "RALLY", "RANGE", "RAPID", "REACH", "READY", "ROUND", "ROUTE", "ROYAL", "SCALE",
  "SCORE", "SCOUT", "SHADE", "SHAPE", "SHARK", "SHARP", "SHELL", "SHIFT", "SHIRT", "SHORT",
  "SIGHT", "SKILL", "SLIDE", "SMART", "SMILE", "SMOKE", "SOLAR", "SOLID", "SOLVE", "SOUND",
  "SPACE", "SPARK", "SPEED", "SPICE", "SPLIT", "SPORT", "STACK", "STAGE", "STAMP", "STAND",
  "START", "STATE", "STEAM", "STEEL", "STONE", "STORE", "STORM", "STORY", "STUDY", "STYLE",
  "SUGAR", "SUNNY", "SUPER", "SWEET", "SWIFT", "SWORD", "TABLE", "TASTE", "TEMPO", "THEME",
  "THINK", "THREE", "TITLE", "TOAST", "TODAY", "TOKEN", "TOPIC", "TORCH", "TOTAL", "TOUCH",
  "TOWER", "TRACK", "TRADE", "TRAIL", "TREAT", "TREND", "TRIAL", "TRICK", "TRUCK", "TRUST",
  "TRUTH", "TWIST", "ULTRA", "UNDER", "UNION", "VALID", "VAULT", "VIDEO", "VIRAL", "VISIT",
  "VOICE", "WATCH", "WHALE", "WHEAT", "WHITE", "WHOLE", "WORLD", "WORTH", "WRITE", "YOUNG"
];

const KEY_ROWS = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
  ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "DEL"]
];

const MAX_ROWS = 6;
const WORD_LEN = 5;

// Round state variables
let secretWord = "";
let currentRow = 0;
let currentGuess = "";
let guesses = [];      // Array of { word, result }
let keyColors = {};    // Tracks best color found per letter ("absent" | "present" | "exact")
let finished = false;
let seconds = 0;
let timerId = null;

// Checks a 5-letter guess against the secret word (greens first, then yellows)
function checkWord(guess, secret) {
  const result = ["absent", "absent", "absent", "absent", "absent"];
  const secretLetters = secret.split("");

  // Pass 1: exact matches
  for (let i = 0; i < WORD_LEN; i++) {
    if (guess[i] === secretLetters[i]) {
      result[i] = "exact";
      secretLetters[i] = null;
    }
  }

  // Pass 2: right letter, wrong position
  for (let i = 0; i < WORD_LEN; i++) {
    if (result[i] === "exact") continue;
    const foundAt = secretLetters.indexOf(guess[i]);
    if (foundAt !== -1) {
      result[i] = "present";
      secretLetters[foundAt] = null;
    }
  }

  return result;
}

// Displays a message banner above the grid
function setStatus(text, type) {
  const box = document.getElementById("wordStatus");
  box.className = "banner visible banner-" + type;
  box.innerHTML = text;
}

// Hides the message banner
function clearStatus() {
  const box = document.getElementById("wordStatus");
  box.className = "banner";
  box.textContent = "";
}

// Shakes the active row briefly if the guess is incomplete
function shakeRow() {
  const row = document.querySelector('.word-row[data-row="' + currentRow + '"]');
  if (!row) return;
  row.classList.remove("shake-row");
  void row.offsetWidth;
  row.classList.add("shake-row");
}

// Rebuilds the 5x6 tile grid and progress bar in the DOM
function drawGrid() {
  const grid = document.getElementById("wordGrid");
  grid.innerHTML = "";

  for (let r = 0; r < MAX_ROWS; r++) {
    const rowEl = document.createElement("div");
    rowEl.className = "word-row";
    rowEl.dataset.row = r;

    const past = guesses[r];
    const isActive = !finished && r === currentRow;

    for (let c = 0; c < WORD_LEN; c++) {
      const tile = document.createElement("div");
      tile.className = "letter-tile";

      if (past) {
        tile.textContent = past.word[c];
        tile.classList.add("state-" + past.result[c]);
      } else if (isActive) {
        const ch = currentGuess[c] || "";
        tile.textContent = ch;
        if (ch) tile.classList.add("filled");
        else if (c === currentGuess.length) tile.classList.add("active-tile");
      }

      rowEl.appendChild(tile);
    }
    grid.appendChild(rowEl);
  }

  document.getElementById("gaugeFill").style.width = Math.round((currentRow / MAX_ROWS) * 100) + "%";
  document.getElementById("turnReadout").textContent =
    "ROW 0" + Math.min(currentRow + 1, MAX_ROWS) + " / 0" + MAX_ROWS;
}

// Draws the clickable QWERTY keyboard with updated letter colors
function drawKeyboard() {
  const deck = document.getElementById("keyboardDeck");
  deck.innerHTML = "";

  KEY_ROWS.forEach(function (rowKeys) {
    const rowEl = document.createElement("div");
    rowEl.className = "key-row";

    rowKeys.forEach(function (key) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "keycap";
      btn.textContent = key;
      btn.disabled = finished;

      if (key === "ENTER") {
        btn.classList.add("wide", "enter-cap");
        btn.addEventListener("click", submitGuess);
      } else if (key === "DEL") {
        btn.classList.add("wide");
        btn.addEventListener("click", deleteLetter);
      } else {
        if (keyColors[key]) btn.classList.add("key-" + keyColors[key]);
        btn.addEventListener("click", function () { addLetter(key); });
      }

      rowEl.appendChild(btn);
    });

    deck.appendChild(rowEl);
  });
}

// Adds a letter to the current guess
function addLetter(letter) {
  if (finished || currentGuess.length >= WORD_LEN) return;
  clearStatus();
  currentGuess += letter.toUpperCase();
  drawGrid();
}

// Removes the last typed letter
function deleteLetter() {
  if (finished || currentGuess.length === 0) return;
  clearStatus();
  currentGuess = currentGuess.slice(0, -1);
  drawGrid();
}

// Submits the 5-letter guess, colors the tiles & keys, and checks for win/loss
function submitGuess() {
  if (finished) return;
  if (currentGuess.length < WORD_LEN) {
    setStatus("ENTER ALL 5 LETTERS FIRST.", "warning");
    shakeRow();
    return;
  }

  const result = checkWord(currentGuess, secretWord);
  guesses.push({ word: currentGuess, result: result });

  // Upgrade keyboard colors (exact > present > absent)
  const priority = { absent: 1, present: 2, exact: 3 };
  for (let i = 0; i < WORD_LEN; i++) {
    const ch = currentGuess[i];
    const nextColor = result[i];
    if (!keyColors[ch] || priority[nextColor] > priority[keyColors[ch]]) {
      keyColors[ch] = nextColor;
    }
  }

  const won = currentGuess === secretWord;
  currentGuess = "";
  currentRow += 1;

  if (won) {
    finishRound(true);
  } else if (currentRow >= MAX_ROWS) {
    finishRound(false);
  } else {
    drawGrid();
    drawKeyboard();
  }
}

// Ends the round, computes the score, and saves it to LocalStorage
function finishRound(won) {
  finished = true;
  clearInterval(timerId);

  let score = 40;
  if (won) {
    const rowsLeft = MAX_ROWS - currentRow;
    const timeBonus = Math.max(0, 100 - seconds);
    score = 350 + rowsLeft * 60 + timeBonus;
  }

  const unlocked = saveGameResult({
    gameId: "wordle",
    gameName: "Letter Press",
    mode: "Classic",
    score: score,
    outcome: won ? "SOLVED" : "MISSED",
    durationSec: seconds
  });

  const user = getCurrentUser();
  if (user) {
    document.getElementById("wordleBest").textContent = user.bestScores.wordle || 0;
  }

  drawGrid();
  drawKeyboard();

  if (won) {
    setStatus(
      "SOLVED (" + secretWord + ") IN " + currentRow + " ROW(S)! +" + score + " PTS." +
      (unlocked.length ? " STICKER: " + unlocked.join(", ") : ""),
      "success"
    );
  } else {
    setStatus("OUT OF ROWS! THE WORD WAS <strong>" + secretWord + "</strong>. +" + score + " PTS.", "error");
  }
}

// Picks a new secret word and resets the board
function startNewRound() {
  clearInterval(timerId);

  secretWord = WORD_LIST[Math.floor(Math.random() * WORD_LIST.length)];
  currentRow = 0;
  currentGuess = "";
  guesses = [];
  keyColors = {};
  finished = false;
  seconds = 0;

  document.getElementById("wordTimer").textContent = "0s";
  clearStatus();
  drawGrid();
  drawKeyboard();

  timerId = setInterval(function () {
    if (!finished) {
      seconds += 1;
      document.getElementById("wordTimer").textContent = seconds + "s";
    }
  }, 1000);
}

document.addEventListener("DOMContentLoaded", function () {
  const user = requireAuth();
  if (!user) return;

  startSessionTimer("sessionChip");
  document.getElementById("navUsername").textContent = "P1: @" + user.username;
  document.getElementById("wordleBest").textContent = user.bestScores.wordle || 0;
  document.getElementById("logoutBtn").addEventListener("click", logoutUser);
  document.getElementById("newGameBtn").addEventListener("click", startNewRound);

  // Physical keyboard support
  document.addEventListener("keydown", function (e) {
    if (finished || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^[a-zA-Z]$/.test(e.key)) {
      addLetter(e.key);
    } else if (e.key === "Backspace") {
      e.preventDefault();
      deleteLetter();
    } else if (e.key === "Enter") {
      e.preventDefault();
      submitGuess();
    }
  });

  startNewRound();
});
