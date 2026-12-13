// File: js/auth.js
// Handles login (index.html) and registration (html/register.html),
// including validation, 3-strike account lockout (shared by username & email),
// and creating the session cookie.

const MAX_STRIKES = 3;
const LOCKOUT_MS = 60 * 1000; // 60-second cooldown
let lockoutTimer = null;

// Shows an alert banner with a message and visual style
function showBanner(id, html, type) {
  const box = document.getElementById(id);
  if (!box) return;
  box.className = "banner visible banner-" + type;
  box.innerHTML = html;
}

// Hides an alert banner
function hideBanner(id) {
  const box = document.getElementById(id);
  if (!box) return;
  box.className = "banner";
  box.textContent = "";
}

// Updates the 3 lockout LED lights on the login page
function updateLEDs(strikes, isLocked) {
  const label = document.getElementById("strikeStatus");
  for (let i = 1; i <= MAX_STRIKES; i++) {
    const bulb = document.getElementById("led" + i);
    if (!bulb) continue;
    bulb.className = "led-bulb";
    if (isLocked) bulb.classList.add("locked");
    else if (i <= strikes) bulb.classList.add("tripped");
  }
  if (label) {
    label.textContent = isLocked ? "LOCKED" : strikes + " / " + MAX_STRIKES + " STRIKES";
  }
}

// Counts down the remaining lockout seconds and re-enables the login button when done
function runLockoutCountdown(lockoutUntil) {
  clearInterval(lockoutTimer);
  const submitBtn = document.getElementById("loginSubmitBtn");

  function tick() {
    const leftMs = lockoutUntil - Date.now();
    if (leftMs <= 0) {
      clearInterval(lockoutTimer);
      lockoutTimer = null;
      submitBtn.disabled = false;
      updateLEDs(0, false);
      showBanner("loginBanner", "LOCKOUT CLEARED. YOU CAN SIGN IN AGAIN.", "success");
      return;
    }
    const secs = Math.ceil(leftMs / 1000);
    submitBtn.disabled = true;
    updateLEDs(MAX_STRIKES, true);
    showBanner(
      "loginBanner",
      '3 STRIKES — ACCOUNT LOCKED. TRY AGAIN IN <span class="lockout-timer">' + secs + "s</span>",
      "warning"
    );
  }

  tick();
  lockoutTimer = setInterval(tick, 500);
}

// Refreshes the LED panel when a player types a username or email
function checkTypedAccount(inputText) {
  const user = findUser(inputText);
  const submitBtn = document.getElementById("loginSubmitBtn");

  clearInterval(lockoutTimer);
  lockoutTimer = null;
  submitBtn.disabled = false;

  if (!user) {
    updateLEDs(0, false);
    return;
  }

  if (user.lockoutUntil && Date.now() < user.lockoutUntil) {
    runLockoutCountdown(user.lockoutUntil);
  } else {
    const strikes = user.lockoutUntil ? 0 : (user.failedAttempts || 0);
    updateLEDs(strikes, false);
  }
}

// Sets up events and form handling for index.html (Login)
function setupLoginPage() {
  seedInitialData();
  if (getCurrentUser()) {
    window.location.href = "html/hub.html";
    return;
  }

  const params = new URLSearchParams(window.location.search);
  if (params.get("expired") === "1") {
    showBanner("loginBanner", "SESSION EXPIRED. PLEASE SIGN IN AGAIN.", "warning");
  } else if (params.get("registered") === "1") {
    showBanner("loginBanner", "ACCOUNT CREATED! SIGN IN BELOW.", "success");
  }

  const idInput = document.getElementById("loginUsername");
  idInput.addEventListener("blur", function () {
    checkTypedAccount(idInput.value);
  });

  document.getElementById("loginForm").addEventListener("submit", function (e) {
    e.preventDefault();
    hideBanner("loginBanner");

    const typedId = idInput.value.trim();
    const password = document.getElementById("loginPassword").value;
    const extend = document.getElementById("rememberMe").checked;

    if (!typedId || !password) {
      showBanner("loginBanner", "ENTER YOUR USERNAME/EMAIL AND PASSCODE.", "error");
      return;
    }

    const found = findUser(typedId);
    if (!found) {
      updateLEDs(0, false);
      showBanner("loginBanner", "NO ACCOUNT FOUND FOR <strong>" + typedId + "</strong>.", "error");
      return;
    }

    // Use the canonical account so username and email share the same lockout counter
    const users = getUsers();
    const user = users[found.username];

    if (user.lockoutUntil && Date.now() < user.lockoutUntil) {
      runLockoutCountdown(user.lockoutUntil);
      return;
    }

    if (user.lockoutUntil && Date.now() >= user.lockoutUntil) {
      user.lockoutUntil = null;
      user.failedAttempts = 0;
    }

    if (user.passwordHash !== hashPassword(password)) {
      user.failedAttempts += 1;

      if (user.failedAttempts >= MAX_STRIKES) {
        user.lockoutUntil = Date.now() + LOCKOUT_MS;
        saveUsers(users);
        runLockoutCountdown(user.lockoutUntil);
      } else {
        const left = MAX_STRIKES - user.failedAttempts;
        saveUsers(users);
        updateLEDs(user.failedAttempts, false);
        showBanner(
          "loginBanner",
          "WRONG PASSCODE FOR @" + user.username + ". <strong>" + left + "</strong> TRY LEFT BEFORE 60s LOCKOUT.",
          "error"
        );
      }
      return;
    }

    user.failedAttempts = 0;
    user.lockoutUntil = null;
    user.loginCount += 1;
    user.lastLoginAt = new Date().toISOString();
    saveUsers(users);

    createSession(user.username, extend ? 30 : 15);
    window.location.href = "html/hub.html";
  });
}

// Updates the live password strength meter on the registration page
function updateStrengthBar(password) {
  const fill = document.getElementById("strengthFill");
  const label = document.getElementById("strengthLabel");

  let score = 0;
  if (password.length >= 6) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (password.length >= 10 || /[^A-Za-z0-9]/.test(password)) score++;

  const widths = ["0%", "25%", "50%", "75%", "100%"];
  const colors = ["transparent", "#a82e69", "#8050a2", "#265986", "#206b85"];
  const texts  = [
    "6+ chars with letters and numbers",
    "LEVEL 1: WEAK",
    "LEVEL 2: FAIR",
    "LEVEL 3: SOLID",
    "LEVEL 4: STRONG"
  ];

  fill.style.width = widths[score];
  fill.style.backgroundColor = colors[score];
  label.textContent = texts[score];
}

// Sets up validation and account creation for html/register.html
function setupRegisterPage() {
  seedInitialData();

  const pwInput = document.getElementById("regPassword");
  pwInput.addEventListener("input", function () {
    updateStrengthBar(pwInput.value);
  });

  document.getElementById("registerForm").addEventListener("submit", function (e) {
    e.preventDefault();
    hideBanner("registerBanner");

    const fullName = document.getElementById("regFullName").value.trim();
    const username = document.getElementById("regUsername").value.trim().toLowerCase();
    const email = document.getElementById("regEmail").value.trim().toLowerCase();
    const birthDate = document.getElementById("regBirthDate").value;
    const password = pwInput.value;
    const confirmPw = document.getElementById("regConfirmPassword").value;

    if (fullName.length < 2) {
      showBanner("registerBanner", "ENTER YOUR FULL NAME (2+ CHARACTERS).", "error");
      return;
    }
    if (!/^[a-z0-9_]{3,16}$/.test(username)) {
      showBanner("registerBanner", "USERNAME MUST BE 3–16 CHARS (LETTERS, NUMBERS, _).", "error");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showBanner("registerBanner", "ENTER A VALID EMAIL ADDRESS.", "error");
      return;
    }
    if (!birthDate) {
      showBanner("registerBanner", "SELECT YOUR BIRTH DATE.", "error");
      return;
    }
    const birthYear = new Date(birthDate).getFullYear();
    if (new Date().getFullYear() - birthYear < 10 || birthYear < 1920) {
      showBanner("registerBanner", "ENTER A VALID BIRTH DATE (MINIMUM AGE 10).", "error");
      return;
    }
    if (password.length < 6 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      showBanner("registerBanner", "PASSCODE MUST BE 6+ CHARS WITH LETTERS AND NUMBERS.", "error");
      return;
    }
    if (password !== confirmPw) {
      showBanner("registerBanner", "PASSCODES DO NOT MATCH.", "error");
      return;
    }

    const users = getUsers();
    if (users[username]) {
      showBanner("registerBanner", "USERNAME <strong>@" + username + "</strong> IS ALREADY TAKEN.", "error");
      return;
    }
    if (findUser(email)) {
      showBanner("registerBanner", "EMAIL <strong>" + email + "</strong> IS ALREADY REGISTERED.", "error");
      return;
    }

    users[username] = {
      username: username,
      fullName: fullName,
      email: email,
      birthDate: birthDate,
      badgeColor: "#a82e69",
      passwordHash: hashPassword(password),
      lastLoginAt: null,
      loginCount: 0,
      failedAttempts: 0,
      lockoutUntil: null,
      totalScore: 0,
      gamesPlayed: 0,
      bestScores: { snake: 0, wordle: 0 },
      achievements: []
    };

    saveUsers(users);
    window.location.href = "../index.html?registered=1";
  });
}

document.addEventListener("DOMContentLoaded", function () {
  if (document.body.dataset.page === "login") setupLoginPage();
  if (document.body.dataset.page === "register") setupRegisterPage();
});
