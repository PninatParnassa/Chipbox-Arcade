# CHIPBOX — Retro Cartridge Arcade

Interactive browser arcade project for Chapter B (JavaScript + DOM), built using HTML5, CSS3, and Vanilla JavaScript with LocalStorage.

## Authors
* Pninat Parnasa & Yael Bashan

## Folder Structure
```
Chipbox-Arcade/
├── index.html                 # P1 Login (username/email, 3-strike account lockout, expiring cookie)
├── html/
│   ├── register.html          # New player registration & password strength bar
│   ├── hub.html               # P1 stats, hoverable stickers, Snake + Letter Press, 4 In-Dev games, tables, iframe
│   ├── game-snake.html        # Game 1: Snake (pure DOM 18x18 grid, Slow / Normal / Fast speeds)
│   ├── game-wordle.html       # Game 2: Letter Press (5-letter word puzzle, dynamic tiles & keyboard)
│   └── rules-frame.html       # Interactive Operator Manual inside an <iframe>
├── css/
│   ├── common.css             # Theme tokens, top bar, buttons, tables, modal
│   ├── auth.css               # Login & registration terminal layout
│   ├── hub.css                # Hub layout, sticker tooltips, cabinet + cartridge framing
│   ├── game-snake.css         # Snake board, segments, apple & D-Pad
│   ├── game-wordle.css        # Wordle grid & QWERTY keycaps
│   └── rules-frame.css        # Stylesheet for html/rules-frame.html
├── js/
│   ├── storage.js             # LocalStorage, expiring cookies, account lookup & initial seed data
│   ├── auth.js                # Validation, shared username/email lockout & 60s countdown
│   ├── hub.js                 # Hub rendering, stickers, prototype rack & tables
│   ├── game-snake.js          # Simple pure-DOM Snake game
│   ├── game-wordle.js         # Simple pure-DOM Letter Press game
│   └── rules-frame.js         # DOM tab switcher & best-score status for rules-frame.html
└── img/                       # Local SVG logo and game illustrations
```

## Quick Start
1. Extract `Chipbox-Arcade.zip` and open `Chipbox-Arcade/` in VS Code.
2. Open `index.html` with Live Server (or directly in your browser).
3. Sign in with `dan` / `dan123` (or `tatum` / `tatum123`, `drose` / `drose123`), or register a new account.