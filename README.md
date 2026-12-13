# 🕹️ CHIPBOX — Retro Cartridge Arcade

**Chapter B Project — Full-Stack Web Development Course | Jerusalem College of Technology (Lev Academic Center) | Academic Year 5787 (תשפ״ז)**

A client-side interactive browser arcade built with **HTML5, CSS3, and Vanilla JavaScript (DOM + LocalStorage)**. The platform features user authentication with a 3-strike lockout system, expiring sessions, two pure-DOM playable games (**Snake** and **Letter Press**), upcoming game prototypes, achievement stickers, and live scoreboards.

---

## 📌 Project Overview

| Detail | Information |
| :--- | :--- |
| **System Name** | CHIPBOX — Retro Cartridge Arcade |
| **Course Context** | Chapter B Project (JavaScript + DOM), Full-Stack Web Development, Lev Academic Center |
| **Developers** | Pninat Parnasa & Yael Bashan |
| **System Type** | Client-side interactive multi-page web application (no backend server or external database) |
| **Core Technologies** | HTML5, CSS3, Vanilla JavaScript (ES6+), DOM Manipulation, LocalStorage |
| **External Libraries** | None — built purely with native browser APIs (no `<canvas>`, no frameworks) |

---

## 🗂️ Table of Contents

1. [About the Platform](#-about-the-platform)
2. [Pages & Features](#-pages--features)
3. [Quick Start (Local Setup)](#-quick-start-local-setup)
4. [Technologies & Implementation](#-technologies--implementation)
5. [Folder Structure](#-folder-structure)
6. [Course Requirements Alignment](#-course-requirements-alignment)

---

## 🎯 About the Platform

**CHIPBOX** recreates the look and feel of a classic retro arcade cabinet in the browser. Players create an account or sign in to track their progress, compete on the combined high-score leaderboard, unlock collectible achievement stickers, and review past runs.

All data—including user profiles, lockout states, session timers, high scores, and activity logs—is managed directly in the browser using **LocalStorage** and pure **DOM manipulation**.

---

## 🧭 Pages & Features

| Area | Description | File |
| :--- | :--- | :--- |
| **Player 1 Login** | Sign in via username or email, 3-strike account lockout with 60s countdown LEDs, and expiring session timer (15 or 30 mins) | [`index.html`](index.html) |
| **Registration** | New player sign-up form with field validation and a live password strength meter | [`html/register.html`](html/register.html) |
| **Arcade Hub** | Player 1 profile stats, hoverable achievement stickers, 2 playable games, 4 "In Development" prototypes, High Scores, Recent Runs filter (`ALL` / `P1 ONLY`), and an embedded Operator Manual | [`html/hub.html`](html/hub.html) |
| **Game 1: Snake** | Pure-DOM 18×18 grid movement & collision game with 3 selectable speed/difficulty levels (*Slow*, *Normal*, *Fast*) and on-screen D-Pad | [`html/game-snake.html`](html/game-snake.html) |
| **Game 2: Letter Press** | Wordle-style 5-letter deduction puzzle with dynamic tile feedback (*exact*, *present*, *absent*) and an interactive QWERTY keyboard | [`html/game-wordle.html`](html/game-wordle.html) |
| **Operator Manual** | Embedded interactive rules and controls guide loaded inside an `<iframe>` on the Hub page | [`html/rules-frame.html`](html/rules-frame.html) |

---

## 🚀 Quick Start (Local Setup)

No package installation, server setup, or database configuration is required.

1. Download or clone the repository to your computer.
2. Open the `Chipbox-Arcade/` folder in **Visual Studio Code**.
3. Open [`index.html`](index.html) using the **Live Server** extension (or open it directly in your browser).
4. Sign in with one of the pre-seeded demo accounts or register a new profile:

| Role | Username | Password |
| :--- | :--- | :--- |
| Demo Player 1 | `dan` | `dan123` |
| Demo Player 2 | `tatum` | `tatum123` |
| Demo Player 3 | `drose` | `drose123` |

> **Note:** Google Fonts are loaded online for retro typography; if offline, the browser automatically falls back to local system fonts.

---

## ⚙️ Technologies & Implementation

| Technology / Concept | Implementation in CHIPBOX |
| :--- | :--- |
| **HTML5** | Semantic page structure, forms, tables, `<iframe>` manual, SVG illustrations, and accessible ARIA labels |
| **CSS3 (Modular)** | Shared design tokens & components in `common.css` alongside dedicated per-page stylesheets (`auth.css`, `hub.css`, etc.) |
| **Layout & Responsive Design** | Flexbox, CSS Grid, CSS custom properties (`:root`), keyframe animations, transitions, and media queries for smaller screens |
| **Vanilla JavaScript** | Modular scripts split by domain (`storage.js`, `auth.js`, `hub.js`, `game-snake.js`, `game-wordle.js`, `rules-frame.js`) |
| **Pure DOM Manipulation** | Dynamic board rendering, grid positioning, tile coloring, and modal dialogs without `<canvas>` or external libraries |
| **State & Session Management** | `localStorage` persistence for users, scores, and run history, paired with session expiration timers and lockout cooldowns |

---

## 📂 Folder Structure

```text
Chipbox-Arcade/
├── index.html                 # P1 Login (username/email, 3-strike lockout, session timer)
├── html/
│   ├── register.html          # New player registration & password strength bar
│   ├── hub.html               # P1 stats, stickers, playable games, In-Dev rack, tables & iframe
│   ├── game-snake.html        # Game 1: Snake (18x18 DOM grid, Slow / Normal / Fast speeds)
│   ├── game-wordle.html       # Game 2: Letter Press (5-letter word puzzle & QWERTY keyboard)
│   └── rules-frame.html       # Interactive Operator Manual inside an <iframe>
├── css/
│   ├── common.css             # Shared theme tokens, top console bar, buttons, banners, tables & modal
│   ├── auth.css               # Login & registration terminal layout
│   ├── hub.css                # Hub layout, sticker tooltips, cabinet & cartridge framing
│   ├── game-snake.css         # Snake board, segments, apple & D-Pad controls
│   ├── game-wordle.css        # Wordle grid & QWERTY keycaps
│   └── rules-frame.css        # Stylesheet for html/rules-frame.html
├── js/
│   ├── storage.js             # LocalStorage helpers, session timer, user lookup & seed data
│   ├── auth.js                # Form validation, shared username/email lockout & 60s countdown
│   ├── hub.js                 # Hub rendering, achievement stickers, prototype rack & tables
│   ├── game-snake.js          # Pure-DOM Snake game logic & difficulty settings
│   ├── game-wordle.js         # Pure-DOM Letter Press logic & keyboard state tracking
│   └── rules-frame.js         # Tab switcher & best-score status for rules-frame.html
├── img/                       # Local SVG logo and game illustrations
└── README.md                  # Project documentation