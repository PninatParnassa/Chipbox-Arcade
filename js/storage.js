// File: js/storage.js
// Handles saving/loading users, game history, and expiring session cookies in the browser.
//
// LocalStorage data structures:
// - cb_users_v4: object keyed by lowercase username, storing user profile, login stats,
//                lockout fields (failedAttempts, lockoutUntil), scores, and stickers.
// - cb_activities_v4: array of recent game runs (newest first).
// - cb_session_v4: mirror of the expiring cookie so sessions also work over file:// URLs.

const USERS_KEY = "cb_users_v4";
const ACTIVITIES_KEY = "cb_activities_v4";
const SESSION_KEY = "cb_session_v4";
const COOKIE_NAME = "cb_auth_v4";

// Simple string hash so passwords are not stored in plain text
function hashPassword(password) {
  let hash = 5381;
  for (let i = 0; i < password.length; i++) {
    hash = ((hash << 5) + hash) + password.charCodeAt(i);
  }
  return "h_" + (hash >>> 0).toString(16);
}

// Returns "." on root pages or ".." on pages inside /html/
function getRootPath() {
  return document.body.dataset.root || ".";
}

// Adds initial players and past runs the first time the site opens
function seedInitialData() {
  if (localStorage.getItem(USERS_KEY)) return;

  const now = Date.now();
  const hour = 60 * 60 * 1000;

  const users = {
    dan: {
      username: "dan",
      fullName: "Dan Cohen",
      email: "dan@chipbox.local",
      birthDate: "2001-05-14",
      badgeColor: "#265986",
      passwordHash: hashPassword("dan123"),
      lastLoginAt: new Date(now - 3 * hour).toISOString(),
      loginCount: 4,
      failedAttempts: 0,
      lockoutUntil: null,
      totalScore: 670,
      gamesPlayed: 3,
      bestScores: { snake: 240, wordle: 430 },
      achievements: ["FIRST GAME", "SNAKE CHARMER"]
    },
    tatum: {
      username: "tatum",
      fullName: "Jayson Tatum",
      email: "tatum@chipbox.local",
      birthDate: "1998-03-03",
      badgeColor: "#206b85",
      passwordHash: hashPassword("tatum123"),
      lastLoginAt: new Date(now - 1 * hour).toISOString(),
      loginCount: 7,
      failedAttempts: 0,
      lockoutUntil: null,
      totalScore: 1180,
      gamesPlayed: 4,
      bestScores: { snake: 390, wordle: 580 },
      achievements: ["FIRST GAME", "SNAKE CHARMER", "WORD MASTER", "1000 PTS"]
    },
    drose: {
      username: "drose",
      fullName: "Derrick Rose",
      email: "drose@chipbox.local",
      birthDate: "1988-10-04",
      badgeColor: "#a82e69",
      passwordHash: hashPassword("drose123"),
      lastLoginAt: new Date(now - 8 * hour).toISOString(),
      loginCount: 3,
      failedAttempts: 0,
      lockoutUntil: null,
      totalScore: 510,
      gamesPlayed: 2,
      bestScores: { snake: 310, wordle: 200 },
      achievements: ["FIRST GAME", "SNAKE CHARMER"]
    }
  };

  const activities = [
    { username: "tatum", gameId: "wordle", gameName: "Letter Press", mode: "Classic", score: 580, outcome: "SOLVED", durationSec: 52, timestamp: new Date(now - 1 * hour).toISOString() },
    { username: "dan",   gameId: "snake",  gameName: "Snake",        mode: "Normal",  score: 240, outcome: "LEN 19", durationSec: 63, timestamp: new Date(now - 3 * hour).toISOString() },
    { username: "drose", gameId: "snake",  gameName: "Snake",        mode: "Fast",    score: 310, outcome: "LEN 18", durationSec: 44, timestamp: new Date(now - 8 * hour).toISOString() },
    { username: "tatum", gameId: "snake",  gameName: "Snake",        mode: "Fast",    score: 390, outcome: "LEN 22", durationSec: 58, timestamp: new Date(now - 18 * hour).toISOString() },
    { username: "dan",   gameId: "wordle", gameName: "Letter Press", mode: "Classic", score: 430, outcome: "SOLVED", durationSec: 74, timestamp: new Date(now - 26 * hour).toISOString() }
  ];

  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  localStorage.setItem(ACTIVITIES_KEY, JSON.stringify(activities));
}

// Reads the users object from LocalStorage
function getUsers() {
  seedInitialData();
  return JSON.parse(localStorage.getItem(USERS_KEY) || "{}");
}

// Writes the users object to LocalStorage
function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// Finds a user account by either username or email (so lockout is shared across both)
function findUser(input) {
  const value = input.trim().toLowerCase();
  if (!value) return null;

  const users = getUsers();
  if (users[value]) return users[value];

  const list = Object.values(users);
  for (let i = 0; i < list.length; i++) {
    if (list[i].email.toLowerCase() === value) {
      return list[i];
    }
  }
  return null;
}

// Reads the activity history array from LocalStorage
function getActivities() {
  seedInitialData();
  return JSON.parse(localStorage.getItem(ACTIVITIES_KEY) || "[]");
}

// Writes the activity history array to LocalStorage
function saveActivities(list) {
  localStorage.setItem(ACTIVITIES_KEY, JSON.stringify(list));
}

// Creates an expiring session cookie and mirrors it in LocalStorage
function createSession(username, minutes) {
  const expiresAt = Date.now() + minutes * 60 * 1000;
  const session = { username: username.toLowerCase(), expiresAt: expiresAt };

  const expiresUtc = new Date(expiresAt).toUTCString();
  document.cookie = COOKIE_NAME + "=" + encodeURIComponent(JSON.stringify(session)) +
    "; expires=" + expiresUtc + "; path=/; SameSite=Lax";

  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

// Returns the active session if it exists and has not expired
function getSession() {
  let session = null;

  const parts = document.cookie.split(";");
  for (let i = 0; i < parts.length; i++) {
    const item = parts[i].trim();
    if (item.startsWith(COOKIE_NAME + "=")) {
      try {
        session = JSON.parse(decodeURIComponent(item.slice(COOKIE_NAME.length + 1)));
      } catch (e) {
        session = null;
      }
      break;
    }
  }

  if (!session) {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw) session = JSON.parse(raw);
  }

  if (!session || Date.now() > session.expiresAt) {
    clearSession();
    return null;
  }

  return session;
}

// Deletes the session cookie and LocalStorage copy
function clearSession() {
  document.cookie = COOKIE_NAME + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax";
  localStorage.removeItem(SESSION_KEY);
}

// Returns the currently logged-in user object (or null)
function getCurrentUser() {
  const session = getSession();
  if (!session) return null;
  const users = getUsers();
  return users[session.username] || null;
}

// Redirects back to the login page if the user is not signed in
function requireAuth() {
  const user = getCurrentUser();
  if (!user) {
    window.location.href = getRootPath() + "/index.html?expired=1";
    return null;
  }
  return user;
}

// Logs out the current user and returns to index.html
function logoutUser() {
  clearSession();
  window.location.href = getRootPath() + "/index.html";
}

// Saves a finished game run, updates scores, and checks for newly earned stickers
function saveGameResult(entry) {
  const session = getSession();
  if (!session) return [];

  const users = getUsers();
  const user = users[session.username];
  if (!user) return [];

  const run = {
    username: user.username,
    gameId: entry.gameId,
    gameName: entry.gameName,
    mode: entry.mode,
    score: Math.round(entry.score),
    outcome: entry.outcome,
    durationSec: Math.max(1, Math.round(entry.durationSec)),
    timestamp: new Date().toISOString()
  };

  const activities = getActivities();
  activities.unshift(run);
  saveActivities(activities.slice(0, 60));

  user.gamesPlayed += 1;
  user.totalScore += run.score;

  if (run.score > (user.bestScores[entry.gameId] || 0)) {
    user.bestScores[entry.gameId] = run.score;
  }

  const unlocked = [];
  function unlock(name) {
    if (!user.achievements.includes(name)) {
      user.achievements.push(name);
      unlocked.push(name);
    }
  }

  unlock("FIRST GAME");
  if (entry.gameId === "snake" && run.score >= 200) unlock("SNAKE CHARMER");
  if (entry.gameId === "wordle" && entry.outcome === "SOLVED") unlock("WORD MASTER");
  if (user.totalScore >= 1000) unlock("1000 PTS");
  if (user.gamesPlayed >= 5) unlock("ARCADE REGULAR");

  users[user.username] = user;
  saveUsers(users);
  return unlocked;
}

// Formats an ISO date string into a short readable date/time
function formatDate(iso) {
  if (!iso) return "--";
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

// Updates the top-bar session countdown every second and redirects when time runs out
function startSessionTimer(elementId) {
  const el = document.getElementById(elementId);
  if (!el) return;

  function update() {
    const session = getSession();
    if (!session) {
      window.location.href = getRootPath() + "/index.html?expired=1";
      return;
    }
    const left = Math.max(0, Math.floor((session.expiresAt - Date.now()) / 1000));
    const mins = String(Math.floor(left / 60)).padStart(2, "0");
    const secs = String(left % 60).padStart(2, "0");
    el.textContent = "TIME " + mins + ":" + secs;
  }

  update();
  setInterval(update, 1000);
}
