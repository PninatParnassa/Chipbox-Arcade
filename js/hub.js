// File: js/hub.js
// Controls the main Arcade Hub (html/hub.html): player stats,
// hoverable achievement stickers, prototype rack, high scores, and recent runs.

// Collectible stickers and what the player needs to do to unlock each one
const STICKERS = [
  { id: "FIRST GAME",     goal: "Finish your first run in Snake or Letter Press." },
  { id: "SNAKE CHARMER",  goal: "Score 200 or more points in a single Snake run." },
  { id: "WORD MASTER",    goal: "Guess the hidden 5-letter word in Letter Press." },
  { id: "1000 PTS",       goal: "Reach 1,000 total points across all your games." },
  { id: "ARCADE REGULAR", goal: "Complete 5 or more total game runs." }
];

// Four upcoming titles shown as "In Development"
const DEV_GAMES = [
  { code: "DEV-03", color: "t-blue",   title: "Trivia Blitz",  desc: "10-round rapid quiz buzzer.",           note: "Question bank is planned for the next release." },
  { code: "DEV-04", color: "t-orange", title: "Labyrinth Run", desc: "Top-down grid maze escape.",            note: "Maze generator is currently being designed." },
  { code: "DEV-05", color: "t-green",  title: "Meteor Dash",   desc: "Asteroid dodger with delta ship.",      note: "Speed curves are still being tuned." },
  { code: "DEV-06", color: "t-red",    title: "Checkers 8x8",  desc: "Classic 8x8 checkers against the CPU.", note: "Computer move logic is still in development." }
];

let currentFilter = "all";

// Updates Player 1 profile info, stat counters, and hoverable sticker chips
function renderProfile(user) {
  document.getElementById("navUsername").textContent = "P1: @" + user.username;

  const badge = document.getElementById("p1Badge");
  badge.textContent = user.fullName.charAt(0).toUpperCase();
  badge.style.backgroundColor = user.badgeColor;

  document.getElementById("p1Name").textContent = user.fullName;
  document.getElementById("p1Meta").textContent =
    "@" + user.username + "  |  LOGINS: " + user.loginCount + "  |  LAST PLAY: " + formatDate(user.lastLoginAt);

  document.getElementById("statScore").textContent = user.totalScore;
  document.getElementById("statPlays").textContent = user.gamesPlayed;
  document.getElementById("statSnake").textContent = user.bestScores.snake || 0;
  document.getElementById("statWordle").textContent = user.bestScores.wordle || 0;
  document.getElementById("snakeBestTag").textContent = user.bestScores.snake || 0;
  document.getElementById("wordleBestTag").textContent = user.bestScores.wordle || 0;

  const list = document.getElementById("stickerList");
  list.innerHTML = "";

  STICKERS.forEach(function (item) {
    const unlocked = user.achievements.includes(item.id);
    const chip = document.createElement("span");
    chip.className = "sticker-chip " + (unlocked ? "unlocked" : "locked");
    chip.tabIndex = 0;

    chip.innerHTML =
      (unlocked ? "★ " : "○ ") + item.id +
      '<span class="sticker-tooltip" role="tooltip">' +
        '<span class="sticker-tooltip-status">' + (unlocked ? "UNLOCKED" : "HOW TO UNLOCK") + "</span>" +
        item.goal +
      "</span>";

    list.appendChild(chip);
  });
}

// Builds the 4 "In Development" prototype cartridge buttons
function renderDevRack() {
  const rack = document.getElementById("prototypeRack");
  rack.innerHTML = "";

  DEV_GAMES.forEach(function (game) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "proto-spine";
    btn.innerHTML =
      '<span class="spine-tab ' + game.color + '">' + game.code + "</span>" +
      '<div class="spine-body">' +
        "<div><h3>" + game.title + "</h3><p>" + game.desc + "</p></div>" +
        '<span class="dev-badge">IN DEV</span>' +
      "</div>";

    btn.addEventListener("click", function () {
      openDevModal(game);
    });
    rack.appendChild(btn);
  });
}

// Populates the High Scores table ranked by total combined score
function renderLeaderboard(currentUser) {
  const tbody = document.getElementById("leaderboardBody");
  const users = Object.values(getUsers()).sort(function (a, b) {
    return b.totalScore - a.totalScore;
  });

  tbody.innerHTML = "";
  users.forEach(function (u, i) {
    const tr = document.createElement("tr");
    if (u.username === currentUser.username) tr.className = "is-player";

    tr.innerHTML =
      '<td class="mono"><strong>#' + (i + 1) + "</strong></td>" +
      "<td>" + u.fullName + ' <span class="mono" style="color:var(--ink-secondary);font-size:0.78rem;">@' + u.username + "</span></td>" +
      '<td class="num-col"><strong>' + u.totalScore + "</strong></td>" +
      '<td class="num-col">' + u.gamesPlayed + "</td>" +
      '<td class="mono" style="font-size:0.78rem;color:var(--ink-secondary);">' + formatDate(u.lastLoginAt) + "</td>";
    tbody.appendChild(tr);
  });
}

// Populates the Recent Runs table (either all players or only the signed-in player)
function renderActivities(currentUser) {
  const tbody = document.getElementById("activitiesBody");
  let list = getActivities();

  if (currentFilter === "mine") {
    list = list.filter(function (item) {
      return item.username === currentUser.username;
    });
  }

  tbody.innerHTML = "";
  if (list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--ink-secondary);">No runs logged yet. Play Snake or Letter Press!</td></tr>';
    return;
  }

  list.slice(0, 10).forEach(function (item) {
    const tr = document.createElement("tr");
    if (item.username === currentUser.username) tr.className = "is-player";

    tr.innerHTML =
      '<td class="mono">@' + item.username + "</td>" +
      "<td><strong>" + item.gameName + '</strong> <span class="mono" style="color:var(--ink-secondary);font-size:0.74rem;">[' + item.mode + "]</span></td>" +
      '<td class="num-col"><strong>' + item.score + "</strong></td>" +
      '<td class="mono" style="font-size:0.76rem;">' + item.outcome + " / " + item.durationSec + "s</td>" +
      '<td class="mono" style="font-size:0.76rem;color:var(--ink-secondary);">' + formatDate(item.timestamp) + "</td>";
    tbody.appendChild(tr);
  });
}

// Opens the popup showing info for an In-Development game
function openDevModal(game) {
  document.getElementById("modalCode").textContent = game.code;
  document.getElementById("modalTitle").textContent = game.title;
  document.getElementById("modalText").textContent =
    game.note + " Only Snake and Letter Press are playable right now.";
  document.getElementById("protoModal").classList.add("open");
}

document.addEventListener("DOMContentLoaded", function () {
  const user = requireAuth();
  if (!user) return;

  startSessionTimer("sessionChip");
  renderProfile(user);
  renderDevRack();
  renderLeaderboard(user);
  renderActivities(user);

  document.getElementById("logoutBtn").addEventListener("click", logoutUser);

  // Wire up the ALL / P1 ONLY toggle buttons
  const buttons = document.querySelectorAll(".toggle-switch");
  buttons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      buttons.forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      currentFilter = btn.dataset.filter;
      renderActivities(user);
    });
  });

  // Close the modal on button click or clicking the dark backdrop
  const modal = document.getElementById("protoModal");
  document.getElementById("closeModalBtn").addEventListener("click", function () {
    modal.classList.remove("open");
  });
  modal.addEventListener("click", function (e) {
    if (e.target === modal) modal.classList.remove("open");
  });
});
