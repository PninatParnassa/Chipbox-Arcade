// File: js/rules-frame.js
// Builds the interactive tabs and player best-score pill inside html/rules-frame.html
// so the embedded iframe page also works directly with the DOM.

const MANUAL_TABS = [
  {
    id: "snake",
    code: "CAB-01",
    label: "01 SNAKE",
    title: "Snake — Controls & Speeds",
    rules: [
      "Steer with Arrow keys, WASD, or the yellow D-Pad below the monitor.",
      "Eat red apples to grow longer and score points without hitting walls or your tail.",
      "Pick Slow (10 pts/apple), Normal (15 pts), or Fast (20 pts) before pressing Start."
    ]
  },
  {
    id: "wordle",
    code: "CART-02",
    label: "02 LETTER PRESS",
    title: "Letter Press — Word Rules",
    rules: [
      "Guess the hidden 5-letter English word within 6 rows.",
      "Green = right spot, Yellow = in the word but different spot, Gray = not in the word.",
      "Type on your keyboard or tap the on-screen keys, then press Enter."
    ]
  },
  {
    id: "system",
    code: "SYS-03",
    label: "03 ACCOUNTS",
    title: "Sessions, Lockout & Local Storage",
    rules: [
      "All profiles, high scores, and stickers are saved locally in browser Local Storage.",
      "Signing in sets an expiring cookie (15 minutes standard, or 30 minutes extended).",
      "Three wrong passwords lock the account (both username and email) for 60 seconds."
    ]
  }
];

let activeTabId = "snake";

// Renders the tab buttons and the selected section's bullet list into the DOM
function renderManual() {
  const tabsEl = document.getElementById("manualTabs");
  const panelEl = document.getElementById("manualContent");

  tabsEl.innerHTML = "";
  MANUAL_TABS.forEach(function (tab) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tab-btn" + (tab.id === activeTabId ? " active" : "");
    btn.textContent = tab.label;
    btn.addEventListener("click", function () {
      activeTabId = tab.id;
      renderManual();
    });
    tabsEl.appendChild(btn);
  });

  const current = MANUAL_TABS.find(function (t) { return t.id === activeTabId; });
  panelEl.innerHTML = "";

  const header = document.createElement("div");
  header.className = "section-header";
  header.innerHTML = '<span class="code-tag">' + current.code + "</span><h3>" + current.title + "</h3>";

  const ul = document.createElement("ul");
  ul.className = "rules-list";
  current.rules.forEach(function (text) {
    const li = document.createElement("li");
    li.textContent = text;
    ul.appendChild(li);
  });

  panelEl.appendChild(header);
  panelEl.appendChild(ul);
}

// Displays the logged-in player's best Snake and Letter Press scores in the iframe header
function showPlayerBests() {
  const pill = document.getElementById("iframePlayerStatus");
  const user = getCurrentUser();
  if (!user) {
    pill.textContent = "GUEST PREVIEW";
    return;
  }
  const sBest = user.bestScores.snake || 0;
  const wBest = user.bestScores.wordle || 0;
  pill.textContent = "@" + user.username.toUpperCase() + " BESTS: " + sBest + " / " + wBest;
}

document.addEventListener("DOMContentLoaded", function () {
  showPlayerBests();
  renderManual();
});
