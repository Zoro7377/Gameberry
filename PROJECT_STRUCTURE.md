# Gameberry — Project Structure & Architecture Reference

Last verified against the source tree: 2026-12-18.

This document maps the real codebase: what exists, where it lives, how the pieces talk to each other, and where to change things. It is written for both new developers and AI coding agents. The UI is branded **Gameberry**, while package/backend names remain Gameberry/RivalryArena for compatibility.

---

## Instructions for AI Coding Agents

1. **Read this file first** before implementing a feature or changing existing behavior.
2. **Verify against the current source.** If code and document disagree, the code wins; update this document in the same change.
3. **Find the existing owner of the behavior** before editing. Reuse `client/src/dsa/structures.js`, `client/src/engines/*`, `client/src/core/*`, the registry, `content/tableCopy.js`, and the existing components instead of duplicating them.
4. **Trace dependencies first.** For a game change, check the engine, its view, its bot, the registry entry, `Match.jsx`, storage modules, and the relevant backend service. The two backends are not interchangeable.
5. **Preserve the split:** pure-ish game rules in `client/src/engines/`, React rendering/input in `client/src/games/`, bots in `client/src/bots/`, browser persistence in `client/src/core/`, REST/auth in `client/src/net/`. There is no client socket layer.
6. **Do not reintroduce online friend play.** The client intentionally supports only local 2-player and versus-computer matches. Socket code in `server/` and `server-java/` is backend-only legacy/external-client support.
7. **Update this document** whenever files are added, removed, renamed, or responsibilities move.
8. **Never assume a feature works because an endpoint or function exists.** Several backend paths are wired but not reachable from the current SPA (see [Known Issues & Inconsistencies](#known-issues--inconsistencies)).
9. **Do not add a second implementation of a data structure.** JS structures are in `client/src/dsa/structures.js`; Java structures are in `server-java/src/main/java/com/rivalryarena/dsa/`.
10. **Do not expose or print secrets.** Environment values are documented by name only.

---

## A. Project Overview

**Gameberry** is a browser-based 1v1/solo game lounge whose games demonstrate classic data structures and algorithms: stacks, queues, hash maps, heaps, linked lists, backtracking, minimax, and BFS. It supports:

- 4 versus games (Tic-Tac-Toe, Connect Four, Memory Card Flip, Minesweeper Race) supporting **local human-vs-human play or a computer opponent**. Minesweeper Race's local human mode is pass-and-play: both players clear the same seeded board in two timed legs with a handover screen between turns.
- The remaining 3 games (2048 Classic, Sudoku 9×9, Speed Sudoku 4×4/6×6) are solo experiences.
- Best-of-N series orchestration, 7-day rivalry titles for local human-vs-human play, match history, personal bests, a DSA Inspector (an educational/inspection panel with an isolated **Try the Logic** lab, not a general-purpose live algorithm debugger), and a responsive dark-hardware UI.
- Online multiplayer is not available through the current frontend; there is no client Socket.IO layer.

**Stack**

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router 6, Framer Motion, Vite 6, Tailwind CSS 3, PostCSS/autoprefixer, Lucide icons |
| Client state | React component state + `localStorage` + REST via `client/src/net/api.js`; no client Socket.IO |
| Active backend | Java 17, Spring Boot 3.2.5, Spring Web, Spring Data MongoDB, Spring WebSocket (backend-only socket support) |
| Alternative backend | Node.js + Express 4 + Socket.IO 4 + Mongoose 8 (backend-only socket support) |
| Database | MongoDB (local by default), with in-memory fallbacks |
| Tests | Vitest 2 (74 JS tests), JUnit 5 (5 Java tests) |

**High-level architecture**

```mermaid
flowchart LR
  B[Browser: React SPA<br/>client/src] -->|HTTP /api| V[Vite dev server :5173]
  V -->|proxy /api| J[Java Spring Boot :3001]
  B -.->|optional, direct| N[Node Express :3001]
  J --> DB[(MongoDB)]
  J --> JM[Java in-memory DSA store]
  N --> DB
  N --> JS[shared JS DSA + registry]
  B <--> LS[(localStorage:<br/>token, titles, history, bests)]
  J -.-> JSOCK[backend socket handlers<br/>not used by SPA]
  N -.-> NSOCK[backend Socket.IO relay<br/>not used by SPA]
```

- In development, the SPA (`http://localhost:5173`) proxies **only `/api`** to the Java server on `http://localhost:3001` (`vite.config.js`).
- The SPA does not connect to `/socket.io`. It has no `socket.io-client` dependency, no `client/src/net/socket.js`, and no WebSocket transport.
- Backend Socket.IO/Spring WebSocket code remains for legacy or external clients, but the current UI cannot reach it through Vite.
- Only one backend can bind `:3001` at a time. `npm run dev` starts the **Java** backend. `npm run dev:node`/`dev:server` starts the Express backend instead.
- The Vercel config builds the SPA only; it does not deploy either backend.

---

## B. Complete Folder Structure

Generated/dependency folders (`node_modules/`, `server-java/target/`, `dist/`, `.mvn/` caches) are intentionally omitted.

```text
Gameberry/
├─ package.json                 npm scripts and JS dependencies
├─ package-lock.json            npm lockfile
├─ vite.config.js               Vite root/proxy/build/test config
├─ tailwind.config.js           Tailwind theme: LCD/chassis colors and fonts
├─ postcss.config.js            Tailwind + autoprefixer registration
├─ vercel.json                  static deploy config
├─ README.md                    user-facing quick start and project description
├─ PROJECT_PLAN.md              original roadmap / academic plan (partly stale)
├─ PROJECT_STRUCTURE.md         this architecture reference
├─ run-all.bat                  Windows launcher: npm run dev
├─ run-java.bat                 Windows launcher: Java backend only
├─ .gitignore
│
├─ client/
│  ├─ index.html                SPA shell, meta tags, fonts, SVG favicon
│  └─ src/
│     ├─ main.jsx               React entry, router, global CSS imports
│     ├─ App.jsx                route table + global layout
│     ├─ index.css              Tailwind entrypoint + legacy/global rules + responsive breakpoints
│     ├─ audio/                 sound provider + sound map
│     ├─ bots/                  bot move generators (one per game family)
│     ├─ components/            shared UI (nav, icons, art, rules, scoreboard, overlays, inspector)
│     ├─ content/               shared house-manual copy and emblems
│     ├─ core/                  storage, series state machine, RNG, clocks
│     ├─ dsa/                   custom JS data structures (+ tests)
│     ├─ engines/               pure-ish game rules + registry (+ tests)
│     ├─ games/                 React boards/views per game
│     ├─ net/                   REST client + auth context only
│     ├─ styles/                dark hardware skins and animations
│     └─ pages/                 route-level pages
│
├─ server/                      Node/Express backend (alternative)
│  ├─ index.js                  Express + backend Socket.IO entry
│  ├─ config.js                 env config
│  ├─ middleware/auth.js        JWT middleware
│  ├─ models/                   Mongoose schemas
│  ├─ routes/                   REST routers
│  ├─ services/                 title, series, leaderboard logic
│  ├─ sockets/index.js          backend-only room relay
│  └─ scripts/seed.js           demo data seeder
│
└─ server-java/                 Default Spring Boot backend
   ├─ pom.xml
   ├─ mvnw.cmd                  Maven wrapper; use this instead of system mvn
   └─ src/
      ├─ main/java/com/rivalryarena/
      │  ├─ RivalryArenaApplication.java
      │  ├─ config/             CORS, JWT utility
      │  ├─ controller/         REST controllers + socket polling shim
      │  ├─ service/            storage/title/series services
      │  ├─ model/              Mongo documents + request shapes
      │  ├─ repository/         Spring Data repositories
      │  ├─ dsa/                custom Java data structures
      │  └─ websocket/          backend-only room registry + socket relay
      ├─ main/resources/application.properties
      └─ test/java/com/rivalryarena/dsa/DsaStructuresTest.java
```

**Folder responsibilities**

| Folder | Responsibility |
|---|---|
| `client/src/pages` | Route screens: landing, lobby/config, match orchestrator, profile |
| `client/src/games` | Rendering + input for each board; no game rules |
| `client/src/engines` | Deterministic game rules and status/inspection API |
| `client/src/bots` | Bot move selection, consumed by the match orchestrator |
| `client/src/core` | Cross-game logic: series, RNG, clocks, localStorage persistence |
| `client/src/dsa` | The custom structures the project demonstrates |
| `client/src/components` | Reusable visual pieces, icons, art, rules drawer, and overlays |
| `client/src/content` | Shared game rules/manual copy and emblem metadata |
| `client/src/net` | REST API/token handling and auth context; no socket client |
| `client/src/styles` | Dark hardware skins, animations, and shared CSS helpers |
| `client/src/audio` | Sound mapping and playback (with synth fallback) |
| `server/` | Alternate Express implementation of the same domain |
| `server-java/` | The backend started by `npm run dev` |

---

## C. File-by-File Explanation

### Root files

**`package.json`** — npm manifest. Scripts: `dev` (Vite + Java concurrently), `dev:client`, `dev:java` (`mvnw.cmd spring-boot:run` via `cmd /c`), `dev:server`/`dev:node` (Express with `--watch`), `build` (`vite build`), `start` (Node server), `seed` (Node seeder), `test`/`test:watch` (Vitest). Dependencies include React, router, framer-motion, Lucide, uuid, Express, Mongoose, server-side Socket.IO, JWT, and bcrypt; dev dependencies include Tailwind 3, PostCSS, autoprefixer, concurrently, Vite, and Vitest. **`socket.io-client` is not installed.** **Edit when** adding dependencies or changing how the app is started/built.

**`vite.config.js`** — Sets `root: 'client'`, React plugin, dev port 5173, proxies **only `/api`** to `:3001`, build output `../dist`, Vitest config (`environment: node`, includes `../client/src/**/*.test.js` and `../server/**/*.test.js`). **Edit when** changing ports, proxy targets, build output, or test discovery.

**`tailwind.config.js`** — Tailwind v3 theme extension: `obsidian`, `chassis`, `elevated`, `well`, `hairline`, `lcd`, `chalk`, and related LCD colors; fonts `Chakra Petch`, `Silkscreen`, `JetBrains Mono`, and `Plus Jakarta Sans`. Content globs cover `client/index.html` and `client/src/**/*.{js,jsx}`.

**`postcss.config.js`** — Registers `tailwindcss` and `autoprefixer`.

**`vercel.json`** — Build command `npm run build`, output `dist`, SPA rewrite `/(.*) → /`. It deploys the frontend only. **Edit when** deployment routing changes.

**`README.md`** — Current quick start, local-only product notes, DSA matrix, seven-game list, title rules, and demo script. **Edit when** user-facing behavior or setup changes.

**`PROJECT_PLAN.md`** — Product plan, DSA matrix, seven-game catalog, series/title rules, and implementation status; Snake Arena appears only as planned/not implemented. **Edit when** plan or status changes.

**`run-all.bat`** — Windows helper that optionally sets `JAVA_HOME` and calls `npm run dev`.

**`run-java.bat`** — Windows helper that runs `mvnw.cmd spring-boot:run` in `server-java/`.

**`.gitignore`** — Ignores generated artifacts, env files, logs, IDE files, Maven `target/`, and compiled classes.

**`package-lock.json`** — Generated npm lockfile. Do not hand-edit.

---

### Client root and styling

**`client/index.html`** — Vite HTML entry: `#root` mount point, `viewport` meta tag, Gameberry title/meta tags, Google Fonts links, and an inline SVG data-URI favicon. **Edit** for document metadata or external assets.

**`client/src/main.jsx`** — Mounts `<App />` inside `React.StrictMode` and `BrowserRouter`; imports `./styles/gameberry.css` first, then `./index.css`. **Edit** only for global providers/router setup.

**`client/src/App.jsx`** — Wraps the app in `AuthProvider` and `SoundProvider`, renders the `.chassis-texture` layer, `Nav`, and the route table: `/` and `/games` → Home; `/play/:gameId` and `/play` → Match; `/arena` and `/lobby` → Lobby; `/match` → Match; `/profile` and `/profile/:userId` → Profile. **Edit when** adding pages/routes or changing global layering.

**`client/src/index.css`** — Tailwind entrypoint (`@tailwind base/components/utilities`) plus global compatibility rules, fonts, hardware shells, and responsive rules around 640px/420px. The `.main` stacking context was removed so modals render above the texture. **Edit when** changing shared responsive behavior or legacy class aliases.

**`client/src/styles/gameberry.css`** — Dark hardware design tokens and skins: `.slate-slab`, `.keycap-*`, `.board-well`, `.badge-*`, `.chassis-texture`, card-flip transforms, stroke-draw animations, 2048 tile palette, and small shared helpers. The texture is kept at `z-index: 20`, below modal/overlay layers. **Edit when** changing the visual hardware system.

**`client/src/content/tableCopy.js`** — `TABLE_COPY`, `TABLE_ORDER`, and `EMBLEMS`. Supplies rules text to `HowToPlay.jsx`, `Match.jsx`, and emblem choices to `Profile.jsx`. **Edit when** changing rules copy, manual order, or emblem metadata.

---

### Audio (`client/src/audio`)

**`SoundContext.jsx`** — React context providing `muted`, `volume`, `toggleMute`, `setVolume`, and `playSound(id)`. Muted by default (`ra_muted` in localStorage); lazily creates an `AudioContext`; attempts `/sounds/<file>.mp3`, then falls back to an oscillator. **Used by** `App.jsx`, `Nav`, `Countdown321`, `Timer`, `Match`.

**`soundMap.js`** — Maps sound ids (`win_nikal`, `loss_khatam`, `combo_hype`, `slide`, `click`, `tick`, etc.) to file names and synth fallback parameters. There is no `client/public/sounds/` directory, so the oscillator path is what runs.

---

### Bots (`client/src/bots`)

All bots export `getMove(state, difficulty)` and never mutate React state. `Match.jsx` drives turn-based bots automatically for bot opponents, race bots automatically during bot races, and solo bots when the player enables auto-play. Bots may return `delayMs` to control their own pace.

- **`ticTacToeBot.js`** — Easy: random; Medium: win/block heuristic; Hard: depth-adjusted minimax (prefers quick wins, delays losses).
- **`connectFourBot.js`** — Alpha-beta search (Easy depth 2, Medium 4, Hard 6) using cloned `Stack` columns, a heuristic evaluator, and centre-first ordering.
- **`memoryBot.js`** — Simulated memory via an LRU cache (`HashMap` + `DoublyLinkedList`); capacity 4/8/16 by difficulty. `Match.jsx` keeps one cache instance per round.
- **`minesweeperBot.js`** — Rule-based solver using a work `Queue` and safe/mine deductions.
- **`sudokuBot.js`** — Paced ghost that fills cells (including wrong user entries) from `state.solution`; `PACE_MS = { easy: 3000, medium: 1500, hard: 800 }`.
- **`game2048Bot.js`** — Heuristic one-ply search with optional second-ply lookahead; skips no-op moves.

---

### Shared components (`client/src/components`)

- **`AppIcon.jsx`** — Unified Lucide icon system. Exports the `ICONS` map, `Icon`, `hasIcon`, `iconLabel`, and game/best/memory-face icon helpers (`GAME_ICON`, `BEST_ICON`, `MEMORY_FACE_ICONS`). Registry `icon` strings such as `grid`, `circleDot`, `layers`, `bomb`, `hash`, `grid2`, and `timer` resolve through this wrapper.
- **`Nav.jsx`** — Sticky, responsive hardware slab: geometric brand mark, Games / My Record / How to Play controls, profile link, and mute toggle. The old pass-and-play `P1 · X` / `P2 · O` toggle was removed; `Match.jsx` uses local player index `0` for the human seat. Depends on `AuthContext`, `SoundContext`, and `HowToPlay`.
- **`HowToPlay.jsx`** — Responsive “Gameberry House Manual” modal/drawer driven by `content/tableCopy.js`; opened from `Nav`.
- **`TableArt.jsx`** — Inline SVG game-card art and emblem set; includes a decorative `snake` emblem but there is no Snake game.
- **`GameCard.jsx`** — Registry game card using `AppIcon` and `TableArt`; solo games navigate to `/play/:id`, versus games navigate to `/lobby` with `selectedGame`/`opponentType` state.
- **`SeriesScore.jsx`** — Responsive scoreboard with per-round win pips and a solo variant. Props include `series`, `p1Name`, `p2Name`, and `isSolo`; stacks on narrow screens.
- **`Countdown321.jsx`** — Local 3-2-1-GO overlay, plays sounds, calls `onComplete`. Uses framer-motion.
- **`Timer.jsx`** — `requestAnimationFrame` display for stopwatch or countdown; handles critical countdown ticks.
- **`CrushedStamp.jsx`** — “CRUSHED!” stamp + confetti overlay with auto-dismiss.
- **`LoserFlash.jsx`** — Red/grayscale defeat flash; calls `onComplete`.
- **`Badge.jsx`** — Expandable rivalry-title card with Lucide trophy/skull icons, 7-day countdown, dates, opponent name, and rematch action to the lobby.
- **`HandoverScreen.jsx`** — Dark pass-and-play shield used by `Match.jsx` between the two seeded Minesweeper legs.
- **`DSAInspector.jsx`** — Collapsible panel showing `engine.inspect(state)` metrics, a hand-written guide per game (`GAME_DSA_GUIDE`), and a **Try the Logic** sandbox tab that reuses the game view with isolated engine state. Keyed by registry ids. Used by `Match`.

---

### Core (`client/src/core`)

- **`random.js`** — Mulberry32 seeded PRNG (`createRandom(seed)` with `next`, `int`, `getState`, `setState`) and `shuffle` (Fisher–Yates).
- **`series.js`** — Best-of-N state machine: `createSeries({ games, format, seed, players, titleMode })`, `nextGame`, `recordRound` (draw replays up to twice, then void + extra round; Best-of-2 sudden death; majority completion), `seriesWinner`, `seriesSummary`.
- **`stopwatch.js`** — `createStopwatch()`, `createCountdown(durationMs)`, and `formatTime(ms)`.
- **`engineContract.js`** — Documents the engine contract and exports `validateEngine(engine)`.
- **`eventBus.js`** — Tiny pub/sub (`createEventBus`, singleton `globalBus`); exported but not used by current pages/engines.
- **`matchHistoryStorage.js`** — localStorage key `ra_match_history_v1`; newest first, max 50. Called by `Match` and `Profile`.
- **`rivalryStorage.js`** — localStorage key `ra_rivalry_titles_v1`; 7-day human-vs-human titles. Rejects bots and removes the reverse-pair title locally on reclaim. Called by `Lobby`, `Profile`, `Match`.
- **`personalBestStorage.js`** — localStorage key `ra_personal_bests_v1`; score/time/streak metrics per game. The Memory key is `memory`, matching the registry id.

---

### DSA (`client/src/dsa`)

**`structures.js`** — The canonical JavaScript implementations demonstrated by the project:

- `Stack` (`push`, `pop`, `peek`, `clear`, `size`, `toArray`)
- `Queue` (head index, `enqueue`, `dequeue`, `size`, `peakSize`, compaction)
- `DoublyLinkedList` (`pushFront`, `pushBack`, `remove`, `popBack`, `values`, `size`)
- `HashMap` (FNV-1a hash, separate chaining, `set/get/has/delete`, `loadFactor`, resize at 0.75)
- `PriorityQueue` (binary heap, comparator, optional `limit` for top-k)

Used by engines, `core/series.js`, and the Node server (`server/services/*`, `server/sockets`). **`__tests__/structures.test.js`** has 28 Vitest tests.

---

### Engines (`client/src/engines`)

All engines follow `create(seed, options) → state`, `apply(state, action) → { state, events }`, `status(state)`, and `inspect(state)`. `apply` returns a new top-level object but mutates nested state in place; treat state as owned by the engine.

- **`ticTacToe.js`** — 3×3 board, `undoStack`/`redoStack`, `move {row,col}`, `undo`, `redo`; win/draw and clutch-block events.
- **`connectFour.js`** — 6×7 grid projected from 7 `Stack` columns; `drop {col}`, `hover {col}`; 4-direction raycast win detection.
- **`memory.js`** — 4×4 or 6×6 deck, Fisher–Yates shuffle, `HashMap` card states and per-player streaks; `flip {index}`, `resolveMismatch`.
- **`minesweeper.js`** — Seeded board, safe opening via BFS `Queue`; `reveal {row,col}`, `flag {row,col}`; exposes `progress` and `peakBFSQueueSize`.
- **`sudoku.js`** — 9×9 backtracking generator with uniqueness check, row/column/box `HashMap`s, and conflict set.
- **`speedSudoku.js`** — 4×4/6×6 generator with `size`/`timeLimitMs`, exported `countSolutions` for uniqueness checks, conflict maps, `move`, and `timeout` (phase `dnf`).
- **`game2048.js`** — 4×4 grid of tile objects, `move {dir}`, `undo` (max 3 snapshots including RNG state), win at target tile (default 2048), loss when no moves.
- **`registry.js`** — `GAME_REGISTRY` (7 games with `id`, `name`, `category`, `icon`, `format`, `modeType`, `engine`, `bot`) and helpers `getGame`, `getVersusGames`, `getSoloGames`. Single source of truth for available games.
- **`__tests__/`** — `engines.test.js` (21), `gameplay.test.js` (6), `titleAndHistory.test.js` (4).

---

### Game views (`client/src/games`)

These are presentational/input components receiving `state`, `onAction`, and `disabled`; they must not contain rules.

- **`TicTacToeView.jsx`** — 3×3 board, winning-line highlight, stroke-animated LCD-green X and chalk O, keyboard/mouse input. The well is locked to `aspect-square` with `min-h-0 shrink-0 overflow-hidden`; cells use `grid-rows-3`, `min-w-0 min-h-0 overflow-hidden`; marks use `max-w-full max-h-full` so squares never resize after a move.
- **`ConnectFourView.jsx`** — Responsive 6×7 board with fluid disc sizing, hover ghost per column, drop animation, and win cells.
- **`MemoryView.jsx`** — Card grid with Lucide emblem faces, flip animation, auto-dispatched `resolveMismatch`, and score/streak display.
- **`MinesweeperView.jsx`** — Grid with reveal/flag mode, touch/mobile support, neighbor colors, and counters.
- **`SudokuView.jsx`** — Responsive 9×9 grid, keyboard navigation, number entry, conflict highlighting, and scaled number pad.
- **`SpeedSudokuView.jsx`** — Responsive 4×4/6×6 grid, number pad, keyboard input, and scaled board padding/text.
- **`Game2048View.jsx`** — Animated tiles, score, undo, arrow keys, and touch swipes.

**Edit a game view** for presentation/input changes only; rules go in the engine.

---

### Networking (`client/src/net`)

- **`api.js`** — Fetch wrapper. Base URL `import.meta.env.VITE_API_URL || '/api'`; stores JWT in `localStorage` key `ra_token`; attaches `Authorization: Bearer`; parses JSON/text and throws on non-2xx. Exports `setToken`, `getToken`, and `api.get/post/put/delete`. Used by `AuthContext`, `Profile`, and `Match`.
- **`AuthContext.jsx`** — `AuthProvider`/`useAuth`. On mount: validates stored token via `/auth/me`, otherwise creates/reuses a device token (`ra_guest_device_token`) and calls `/auth/guest`; on total failure creates an offline mock user. Provides `user`, `loading`, `login`, `register`, and `logout`.

There is no `socket.js`, no client emitters/listeners, and no `VITE_WS_URL` usage.

---

### Pages (`client/src/pages`)

- **`Home.jsx`** — Landing page with the featured Tic-Tac-Toe showcase, player ledger (wins/win-rate), a single “All Tables” registry shelf. Uses `GameCard`, `TableArt`, `AppIcon`, and `openTable(..., 'bot'|'local')`.
- **`Lobby.jsx`** — Configures local/bot matches only: opponent mode (`bot` or `local`), bot difficulty, series format (1/2/3/5), title mode, rival name, and game pool. Bot selection forces `titleMode` false. Shows active rivalries/titles and navigates immediately to `/play` with `{ format, titleMode, games, players }`.
- **`Match.jsx`** — Gameplay orchestrator: creates the series, seeds rounds, mounts engine + view by `currentGameId`, drives local/bot turns, timers, round/series completion, rematch/reset, overlays, rules panel from `TABLE_COPY`, DSA Inspector, and per-round localStorage records. The local human seat is `myPlayerIndex = 0`; there are no remote moves. Bot races advance a private `botBoardState` and show a `RoboRival: X%` badge; local 2P Minesweeper runs two seeded legs via `HandoverScreen` and compares wins, then elapsed time. For 1v1 matches it also attempts `POST /api/matches` with backward-compatible Java/Node fields; solo runs skip that POST.
- **`Profile.jsx`** — Shows active titles (`Badge`), match history, personal bests, and login/register modal. Guests/no-id users use local storage; registered users use server results and fall back to empty/error state on failure. Includes an emblem picker driven by `content/tableCopy.js` and `TableArt.jsx`.

---

### Node backend (`server/`)

The Express backend mirrors the Java API but is not started by `npm run dev`.

- **`config.js`** — Reads `PORT`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_ORIGIN`, `TITLE_DURATION_DAYS`, `TITLE_CLEANUP_DAYS` with development defaults.
- **`index.js`** — Express entry: CORS, JSON body parsing, mounts `/api/auth`, `/api/users`, `/api/matches`, `/api/titles`, `/api/leaderboards`, `/api/health`, creates a backend Socket.IO server, connects to Mongo with a timeout, and continues offline.
- **`middleware/auth.js`** — `auth` and `optionalAuth` JWT middleware.
- **`models/`** — Mongoose schemas for `User`, `MatchRecord`, `RivalryTitle`, and `Leaderboard`.
- **`routes/`** — REST routers for auth, users, matches, titles, and leaderboards.
- **`services/`** — Title rules, series completion, and leaderboard top-k logic using JS DSA structures.
- **`sockets/index.js`** — Backend-only Socket.IO room relay with in-memory `rooms`/`presence`/`soundboardCooldowns` (`HashMap`), room codes, and move/progress/result/rematch events. The current SPA never connects to it.
- **`scripts/seed.js`** — Clears and seeds demo bots, humans, a sample match/title, and leaderboard times. Requires MongoDB.

---

### Java backend (`server-java/src/main/java/com/rivalryarena`)

- **`RivalryArenaApplication.java`** — `@SpringBootApplication` entry; pings Mongo and toggles `DataStoreService.mongoConnected`.
- **`config/CorsConfig.java`** — Global CORS allowing all origins/methods/headers.
- **`config/JwtUtil.java`** — Hand-rolled HS256 JWT: `generateToken` (30 days), validation, and claim extraction. Secret is hardcoded (documented as a risk, not a value).
- **`controller/AuthController.java`** — `/api/auth`: `POST /guest`, `POST /register`, `POST /login`, `GET /me`. BCrypt password hashing; guest ids and deviceToken reuse.
- **`controller/HealthController.java`** — `GET /api/health` → status/server time/Mongo flag/backend label.
- **`controller/LeaderboardController.java`** — `GET /api/leaderboards/{board}` and `POST /api/leaderboards/{board}`.
- **`controller/MatchController.java`** — `POST /api/matches` and `GET /api/matches?userId=`. Accepts the backward-compatible superset payload sent by `Match.jsx`.
- **`controller/TitleController.java`** — `GET /api/titles/{userId}`.
- **`controller/UserController.java`** — `GET /api/users/{id}`.
- **`controller/SocketIoPollingController.java`** — Engine.IO v4 polling handshake shim. Backend-only; an external Socket.IO client could use it, but the SPA never requests `/socket.io`.
- **`service/DataStoreService.java`** — Mongo repositories when connected, otherwise Java DSA-backed memory: `CustomHashMap` for users/titles, `DoublyLinkedList` for matches, `MinHeapPriorityQueue` per leaderboard.
- **`service/SeriesService.java`** — `recordMatchResult`: stats, title renew/reclaim/mint, and match save. Depends on incoming `winnerId`/`loserId` compatibility fields.
- **`service/TitleRulesService.java`** — 7-day title constant, pair keys, bot rejection, and minting.
- **`model/`** — `User`, `MatchRecord`, `RivalryTitle`, and `LeaderboardEntry` Mongo documents. Shapes differ from the Node models.
- **`repository/`** — Spring Data repositories for users, matches, titles, and leaderboards.
- **`dsa/`** — `CustomHashMap`, `CustomQueue`, `CustomStack`, `DoublyLinkedList`, and `MinHeapPriorityQueue`.
- **`websocket/WebSocketConfig.java`** — Registers `GameSocketHandler` at `/socket.io/`, `/socket.io`, and `/ws`. Backend-only.
- **`websocket/GameSocketHandler.java`** — Raw Spring WebSocket handler that emulates Socket.IO framing for external clients and handles room/move/progress/result/rematch events. The current SPA does not consume these frames.
- **`websocket/Room.java` / `RoomRegistry.java`** — Room model and `CustomHashMap`-backed registry with generated codes.
- **`src/main/resources/application.properties`** — `server.port=3001`, Mongo URI with 2 s selection/connect timeouts, `auto-index-creation=false`, and log levels.
- **`src/test/java/com/rivalryarena/dsa/DsaStructuresTest.java`** — JUnit 5 tests for the Java structures.

---

## D. Frontend Architecture

**Entry and routing**

`main.jsx → App.jsx` provides auth/sound contexts and routes. `Nav` is always visible. Pages are thin; `Match.jsx` is the gameplay orchestrator.

**State management**

- No Redux/Zustand. State is React `useState`/`useRef`.
- `AuthContext` holds the authenticated/mock user; pass-and-play state lives in `Match.jsx`.
- `SoundContext` holds mute/volume.
- Persistence is browser-first: `matchHistoryStorage`, `rivalryStorage`, `personalBestStorage`, `api.js` token, sound settings, and auth device token.
- Series state is created in `Match.jsx` with `createSeries`, advanced with `recordRound`, and stored in React state.

**Game flow**

1. `Home` renders registry cards and the featured table.
2. `GameCard` routes solo games straight to `/play/:id` and versus games to `/lobby`.
3. `Lobby` builds `{ format, titleMode, games, players }` from the **bot or local** selection and navigates immediately to `/play`.
4. `Match` creates the series and first engine state, shows the local `Countdown321` overlay, then renders the matching view with `handleEngineAction`.
5. Engine events drive sounds; `status()` ends the round; `recordRound` advances the series; the end overlay offers reset or lobby.
6. Completion writes localStorage history/titles/bests and, for 1v1 matches, attempts `POST /api/matches`.

**API communication**

All REST calls go through `client/src/net/api.js`:

| Caller | Call |
|---|---|
| `AuthContext` | `GET /auth/me`, `POST /auth/guest`, `POST /auth/login`, `POST /auth/register` |
| `Profile` | `GET /titles/:userId`, `GET /matches?userId=` |
| `Match` | `POST /matches` (1v1 only) |

The SPA has **no socket calls**. Backend socket handlers are documented in section H for legacy/external clients only.

**Styling/assets**

Tailwind v3 utility classes are used throughout JSX, with dark hardware skins in `client/src/styles/gameberry.css`, legacy/global rules and responsive breakpoints in `client/src/index.css`, and theme tokens/fonts in `tailwind.config.js`. Icons are Lucide via `AppIcon.jsx`; inline SVG art lives in `TableArt.jsx`, `Nav.jsx`, `Home.jsx`, and the favicon. There are no image asset files. Sound files are referenced but absent, so the synth fallback plays. Fonts load from Google Fonts.

**Responsive behavior**

- `Nav` wraps into full-width rows on small screens; control sizes shrink.
- `SeriesScore` stacks vertically instead of forcing a horizontal three-column scoreboard.
- Match overlays, rules cards, stage padding, and buttons use `sm:` breakpoints.
- Connect Four discs scale fluidly; Sudoku/Speed Sudoku/Memory pads and cells scale down.
- Tic-Tac-Toe rows are fixed equal tracks and the board well is aspect-locked, preventing squares from changing height/width after marks appear.
- `.chassis-texture` is `z-index: 20` and `.main` no longer creates a stacking context, so modals/overlays render above the texture.

---

## E. Backend Architecture

### Which backend is active?

- `npm run dev` → Vite + **Java 17 / Spring Boot 3.2.5** (`server-java`) on port 3001. This is the default backend selected by the project's dev script.
- `npm run dev:node` (alias `dev:server`) / `npm start` → **Node.js / Express** (`server`) on port 3001. It remains a runnable alternative implementation, not removed; the client normalizes shape differences (`id`/`guest` vs `_id`/`isGuest`).
- Both expose REST endpoints under `/api/*` and cannot run simultaneously on port 3001. They use different Spring/Mongoose document schemas, collection names, and auth checks, so their persisted data is not interchangeable.
- Neither backend's Socket.IO / WebSocket handlers are connected to the current React frontend (there is no client Socket.IO layer).

### Java backend (default)

- REST controllers under `/api/*` for auth, users, matches, titles, leaderboards, health, and Socket.IO polling/WebSocket endpoints.
- `DataStoreService` uses Mongo repositories when the startup ping succeeds (`mongoConnected`) and falls back to Java DSA-backed in-memory structures per operation on failure/offline.
- Auth: BCrypt via `spring-security-crypto` and a custom HS256 JWT in `JwtUtil` (30-day expiry, hardcoded secret). Only `GET /api/auth/me` validates the JWT; other controllers accept requests without token validation.
- Socket handlers exist (`GameSocketHandler`, `RoomRegistry`, polling controller) but the SPA never connects.

### Node backend (alternative)

- Express routers under `/api/*`, Mongoose models, JWT via `jsonwebtoken` (30-day expiry, `JWT_SECRET`), and a backend Socket.IO server.
- Backend services import shared client DSA modules (`HashMap` in `seriesService.js`/`sockets/index.js`, `PriorityQueue` in `leaderboardService.js`); the socket handler imports `GAME_REGISTRY` but does not use it.
- `auth` middleware validates JWTs on `GET /api/auth/me`, `POST /api/matches`, and `POST /api/leaderboards`; other routes are public.
- Offline behavior: health reports `mongoConnected: false`, guest auth returns an ephemeral identity, register/login return 503, many reads return empty lists, and writes requiring Mongo are skipped.
- Includes the only seed script (`npm run seed`).

---

## F. Database and Authentication

**Persistence layers (separate, not interchangeable)**

- **MongoDB** is the primary persistent store when reachable. Node defaults to `mongodb://localhost:27017/rivalry-arena` (`MONGO_URI`); Java uses `spring.data.mongodb.uri` in `application.properties` with 2s timeouts.
  - Java collections (`@Document`): `users`, `match_records`, `rivalry_titles`, `leaderboards`; app-generated string ids; `spring.data.mongodb.auto-index-creation=false`.
  - Node collections (Mongoose defaults): `users`, `matchrecords`, `rivalrytitles`, `leaderboards`; ObjectId `_id`; schema indexes include unique `users.username`, unique `leaderboards {board, userId}`, and non-unique title indexes on `{winner, loser}` and `{expiresAt}`.
  - Document shapes differ. Java `MatchRecord` stores `seriesId`, `format`, `titleMode`, `players[{id, username}]`, `winnerId`, `winnerName`, `loserId`, `loserName`, `seriesScore`, `rounds` (`gameId`, `winnerId`, `draw`, `durationMs`), `titleAwarded`, `createdAt`. Node `MatchRecord` stores `players[{userId, username}]`, `mode`, `format`, `games`, `finalScore`, `winner`, `titleMode`, `startedAt`, `completedAt`. Java titles use `winnerId`/`loserId`/`pairKey`, while Node titles use `winner`/`loser`. Java leaderboard entries have no unique `(board, userId)` index; Node enforces one entry per pair.
- **Java in-memory fallback (not durable):** when Mongo is unavailable or a repository call fails, `DataStoreService` serves from `CustomHashMap` (users, titles, per-board leaderboard heaps), `DoublyLinkedList` (match records), and `MinHeapPriorityQueue` (top-10 leaderboards). Data is lost on restart. Leaderboard submissions also insert into the in-memory heap even when Mongo is connected, and title expiry is applied on in-memory title reads.
- **Node offline behavior:** has no in-memory database equivalent; unavailable Mongo yields an ephemeral guest identity and empty/503 responses as noted in Section E.
- **Browser `localStorage` (client-side state, not a MongoDB replacement):**
  - `ra_token` (JWT), `ra_guest_device_token`, `ra_guest_name` (session/guest bootstrap), `ra_muted`, `ra_volume`, and `gameberry_emblem` (with legacy `tabletop3310_emblem` fallback) for UI/preferences.
  - `ra_match_history_v1` records completed local matches (solo and 1v1) and is used by the Profile page for guests.
  - `ra_personal_bests_v1` stores local per-game personal bests; there is no backend endpoint for personal bests.
  - `ra_rivalry_titles_v1` stores local 7-day human-vs-human titles (max 10 non-expired; bots rejected). Local titles are separate from backend `RivalryTitle` records.

**Authentication flow**

1. On load, the client checks `ra_token`; if present it calls `GET /api/auth/me` and signs in. An invalid/expired token is discarded.
2. Otherwise it creates/reuses `ra_guest_device_token` and posts `/api/auth/guest` with `username`, `guestToken`, and `deviceToken`; the returned JWT is stored in `ra_token`.
3. If the backend is unreachable, the client falls back to a local mock guest user with no token.
4. Registered users register/login from the Profile modal; the JWT is stored in `ra_token`.
5. `api.js` attaches `Authorization: Bearer <token>` to API requests. Logout clears `ra_token` and sets a local guest user object without calling the server.

**Guest identities**

- Java `POST /api/auth/guest` accepts optional `deviceToken`/`guestToken` and optional `username`, reuses an existing user by `deviceToken`, otherwise creates a `guest_...` user with a generated or provided username (min 2 chars to use the provided one) and saves via `DataStoreService`.
- Node `POST /api/auth/guest` requires `username` (min 2), uses `guestToken`/`deviceToken`, and reuses by `guestToken` via `User.findOrCreateGuest`; without Mongo it returns an ephemeral user object and JWT that is not persisted.
- Both issue 30-day HS256 JWTs. Node uses `jsonwebtoken`; Java hand-implements token generation/validation.

**Registered users**

- Java `POST /api/auth/register` requires non-empty username and password ≥ 3 chars, hashes with BCrypt, rejects duplicate usernames via lookup, and stores via `DataStoreService`. `POST /api/auth/login` verifies BCrypt.
- Node `POST /api/auth/register` requires username ≥ 2 and password ≥ 4, requires Mongo, hashes with `bcryptjs` (cost 10), and returns 503 when Mongo is down. Duplicate usernames are rejected by the unique index/409 handling.
- User response fields differ: Java user JSON exposes `id` and `guest` (`passwordHash`/`deviceToken` ignored); Node exposes `_id` and `isGuest`; the client's `AuthContext` normalizes both.

**Authorization and persistence paths**

- Node enforces JWT on `GET /api/auth/me`, `POST /api/matches`, and `POST /api/leaderboards` (`{board, time}` using the token's user). Java validates the JWT only on `GET /api/auth/me`; its other controllers accept requests without authentication (for example, Java leaderboard submission reads `userId`/`username` from the request body, and Java has no title cleanup endpoint while Node exposes `POST /api/titles/cleanup`).
- Registered users' Profile page fetches `GET /api/titles/:id` and `GET /api/matches?userId=...`; guest profiles read local storage. Both backends trust the submitted series payload rather than replaying the games.
- `Match.jsx` posts completed 1v1 series with both Java and Node field names; failures are logged and local history remains. Solo runs only update local history.
- Environment names in use: Node `PORT`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_ORIGIN`, `TITLE_DURATION_DAYS`, `TITLE_CLEANUP_DAYS`; client `VITE_API_URL`; Java database settings live in `application.properties` and the JWT secret is hardcoded in `JwtUtil.java`. No `.env` file is committed.

---

## G. Games and DSA Implementations

**Registry is the source of truth:** `client/src/engines/registry.js`. There are 7 games. There is **no Snake game**; a decorative `snake` emblem id remains in `TableArt.jsx`, `tableCopy.js`, and `Profile.jsx`.

| Game | ID | Engine | View | Bot | Mode |
|---|---|---|---|---|---|
| Tic-Tac-Toe | `tic-tac-toe` | `ticTacToe.js` | `TicTacToeView.jsx` | `ticTacToeBot.js` | local 1v1 or bot, turn-based |
| Connect Four | `connect-four` | `connectFour.js` | `ConnectFourView.jsx` | `connectFourBot.js` | local 1v1 or bot, turn-based |
| Memory Card Flip | `memory` | `memory.js` | `MemoryView.jsx` | `memoryBot.js` | local 1v1 or bot, turn-based |
| Minesweeper Race | `minesweeper` | `minesweeper.js` | `MinesweeperView.jsx` | `minesweeperBot.js` | local pass-and-play or bot race |
| 2048 Classic | `2048` | `game2048.js` | `Game2048View.jsx` | `game2048Bot.js` | solo |
| Sudoku 9×9 | `sudoku` | `sudoku.js` | `SudokuView.jsx` | `sudokuBot.js` | solo |
| Speed Sudoku | `speed-sudoku` | `speedSudoku.js` | `SpeedSudokuView.jsx` | `sudokuBot.js` | solo |

**Shared mechanics**

- Seeded boards: engines use `createRandom(seed)` so a seed reproduces the same board.
- Events: `move`, `win`, `loss`, `draw`, `combo`, `reveal`, `merge`, `flip`, `match`, `mismatch`, `flag`, and `invalid`; `Match.jsx` maps some to sounds.
- Bots: turn-based/race bots run automatically in bot matches; solo bots run via the opt-in auto-play toggle; `delayMs` controls ghost pacing.
- Local play: two human players share the device; Minesweeper uses two seeded legs with a handover shield. Bot races use a separate bot board and a local progress badge. There are no mirrored human boards or server-authoritative race adjudication in the SPA.
- Backend-only online capability: server handlers still relay moves and race progress for external clients, but no current UI emits or listens for those events.

**DSA map — frontend / gameplay (JavaScript)**

Custom client structures live in `client/src/dsa/structures.js`; engines expose their state/metrics through `inspect()` for the in-game DSA Inspector.

| Concept | Implementation | Actual use |
|---|---|---|
| Stack | `client/src/dsa/structures.js` | Tic-Tac-Toe `undoStack`/`redoStack`; 2048 snapshot `undoStack` (max 3, includes RNG state); Connect Four 7 column stacks; Connect Four bot clones columns as stacks for search |
| Queue | `client/src/dsa/structures.js` | Minesweeper BFS flood-fill reveal; Minesweeper bot deduction worklist; client series game order (`core/series.js`) |
| Doubly linked list | `client/src/dsa/structures.js` | Memory bot LRU cache (paired with `HashMap`) only |
| HashMap | `client/src/dsa/structures.js` | Memory `cardMap`/`streakMap`; Sudoku 9×9 and Speed Sudoku row/column/box conflict counts; Memory bot LRU lookup |
| Priority queue / heap | `client/src/dsa/structures.js` | No frontend gameplay use; the shared JS module is imported by the Node backend leaderboard service (backend-only) |
| 2D arrays / grids | engine state | Board/grid state for Tic-Tac-Toe, Connect Four, Minesweeper, Sudoku 9×9, Speed Sudoku, and 2048; Memory stores its shuffled deck as a 1D array with HashMap card states |
| Dynamic arrays + Fisher–Yates | `core/random.js` (`shuffle`), engines | Memory deck; Minesweeper mine coordinates; Sudoku/Speed Sudoku cell and candidate shuffles; client series game order; seeded `createRandom(seed)` |
| Backtracking | `sudoku.js`, `speedSudoku.js` | Puzzle generation; Sudoku/Speed Sudoku uniqueness checks count solutions up to 2 |
| BFS | `engines/minesweeper.js` (`Queue`) | Flood-fill reveal cascade |
| Minimax / heuristics | `bots/connectFourBot.js`, `bots/ticTacToeBot.js`, `bots/game2048Bot.js`, `bots/minesweeperBot.js` | Connect Four alpha-beta (depth 2/4/6); Tic-Tac-Toe Hard plain minimax (no alpha-beta), Medium win/block heuristic, Easy random; 2048 heuristic one-ply, Hard two-ply lookahead (no expectimax); Minesweeper queue-based deductions with random fallback |

**DSA map — backend / storage (separate from gameplay)**

- Node (`server/`) imports the JS structures from `client/src/dsa/structures.js`: `HashMap` in `seriesService.js` (active-title cache) and `sockets/index.js` (rooms, presence, soundboard cooldowns); `PriorityQueue` in `leaderboardService.js` (top-10 heap). These are backend storage/relay helpers; the socket handlers are not connected to the current frontend.
- Java (`server-java/`) has independent implementations under `dsa/`: `CustomHashMap` in `DataStoreService` (in-memory users, titles, per-board leaderboard heaps) and `RoomRegistry` (rooms); `DoublyLinkedList` in `DataStoreService` (in-memory match records); `MinHeapPriorityQueue` in `DataStoreService` (in-memory top-10 leaderboards).
- `CustomStack` and `CustomQueue` exist only as standalone Java DSA classes exercised by `DsaStructuresTest`; they are not used in gameplay or runtime storage.
- Shared concepts (HashMap, doubly linked list, priority queue/min-heap, stack, queue) are implemented independently in JS and Java; Node reuses the client JS module, while Java has its own classes.

**Adding or modifying a game**

To add a game, create the engine, view, optional bot, registry entry, `DSAInspector` guide, `content/tableCopy.js` rules entry, `AppIcon.jsx` icon key/`GAME_ICON` mapping (and memory-face entry if needed), `TableArt.jsx` art, `Match.jsx` `renderGameView` case, and tests. To modify rules, change the engine and its tests; the view should not need rule changes. To adjust presentation, change the view and shared Tailwind/CSS classes.

---

## H. API and Communication Reference

The current React frontend does not establish Socket.IO or WebSocket connections. Backend socket handlers are therefore not part of the active frontend communication flow.

### Active REST API — Java backend (`server-java`)

| Method | Path | Purpose | Auth |
|---|---|---|---|
| GET | `/api/health` | Status, server time, Mongo flag, backend label | No |
| POST | `/api/auth/guest` | Create guest + JWT (`body.deviceToken` optional) | No |
| POST | `/api/auth/register` | Register with username/password | No |
| POST | `/api/auth/login` | Log in | No |
| GET | `/api/auth/me` | Current user from Bearer token | Bearer |
| GET | `/api/users/{id}` | User + active titles | No |
| GET | `/api/matches?userId=` | Matches for user (requires param) | No |
| POST | `/api/matches` | Record a `MatchRecord` and apply title rules | No |
| GET | `/api/titles/{userId}` | Titles for user | No |
| GET | `/api/leaderboards/{board}` | Top 10 entries | No |
| POST | `/api/leaderboards/{board}` | Submit `{userId, username, bestTime}` | No |
| GET/POST | `/socket.io*` | Engine.IO polling handshake shim (backend-only) | — |

### Alternative REST API — Node backend (`server`)

| Method | Path | Purpose | Auth |
|---|---|---|---|
| GET | `/api/health` | Status + Mongo flag | No |
| POST | `/api/auth/guest` | Ephemeral or DB guest | No |
| POST | `/api/auth/register` | DB-only registration | No |
| POST | `/api/auth/login` | DB-only login | No |
| GET | `/api/auth/me` | Current user | Bearer |
| GET | `/api/users/{id}` | Profile | No |
| GET | `/api/users/{id}/titles` | User titles | No |
| GET | `/api/matches?userId=` | Recent matches | No |
| POST | `/api/matches` | Complete series `{players, mode, format, games, finalScore, winner, titleMode}` | Bearer |
| GET | `/api/titles/active` | Active titles | No |
| GET | `/api/titles/{userId}` | Titles for user | No |
| POST | `/api/titles/cleanup` | Expire/delete old titles | No |
| GET | `/api/leaderboards/{board}` | Top 10 | No |
| POST | `/api/leaderboards` | Submit `{board, time}` | Bearer |

### Legacy / backend-only WebSocket functionality (not used by current frontend)

**Current SPA emitters: none. Current SPA listeners: none.** The table documents what external/legacy Socket.IO clients can do against the backend handlers. Java registers WebSocket handlers at `/socket.io/`, `/socket.io`, and `/ws` (`WebSocketConfig`), plus an HTTP Engine.IO polling shim (`SocketIoPollingController`); Node attaches Socket.IO to its HTTP server. Vite proxies `/api` only and does not proxy `/socket.io`.

| Event | Direction | Payload | Java handler | Node handler |
|---|---|---|---|---|
| `set-user` | client → server | `{userId, username}` | Yes | Yes |
| `create-room` | client → server | `{format,titleMode,games,hostName}` (+ack) | Yes | Yes |
| `join-room` | client → server | `{code, guestName}` (+ack) | Yes | Yes |
| `leave-room` | client → server | `{code}` | Yes | Yes |
| `move` | both | `{roomCode, gameId, action}` | Yes → `opponent-move` | Yes |
| `progress` | client → server | `{roomCode, percentage}` | Yes → `opponent-progress` | Yes |
| `result` | client → server | `{roomCode, result}` | Yes → `opponent-result` | Yes → `opponent-result` |
| `room-updated` | server → client | `{room}` | Yes | Yes |
| `match-countdown-start` | server → client | `{room,countdownSec,seed}` | Yes | Yes |
| `room-closed` | server → client | `{reason}` | Yes | Yes |
| `opponent-move` | server → client | `{gameId, action, ...}` | Yes | Yes |
| `opponent-progress` | server → client | `{userId, percentage}` | Yes | Yes |
| `opponent-result` | server → client | `{userId, result}` | Yes | Yes |
| `rematch-request` | client → server | `{roomCode}` | Yes | Yes |
| `rematch-accept` | client → server | `{roomCode}` | Yes | Yes |
| `rematch-offered` | server → client | `{from}` | Yes | Yes |
| `rematch-start` | server → client | `{seed}` | Yes | Yes |
| `player-disconnected` | server → client | `{userId}` | No | Yes |
| `opponent-disconnected` | server → client | `{roomCode, message}` | Yes (on connection close, also emits `room-closed`) | No |
| `error` | server → client | `{message}` | Yes | No |

---

## I. Testing

**Framework:** Vitest 2 (`npm test`, config in `vite.config.js`), plus JUnit 5 (`mvnw.cmd test` in `server-java/`).

**Last verified:** 2026-12-18 by running `npm test -- --run` and `mvnw.cmd test`. Results: **74 JavaScript tests passed** (6 files, 0 failed) and **5 Java tests passed** (0 failed), **79 total** — matching the inventory below.

| File | Tests | Covers |
|---|---|---|
| `client/src/dsa/__tests__/structures.test.js` | 28 | Stack, Queue (peak/compaction), DoublyLinkedList, HashMap (resize), PriorityQueue (min/max/limit/comparator) |
| `client/src/engines/__tests__/engines.test.js` | 21 | Contract, determinism, and `inspect` for each registered engine (7 × 3) |
| `client/src/engines/__tests__/gameplay.test.js` | 6 | Tic-Tac-Toe/Connect Four apply + bot moves, Best-of-1 series, Memory auto-resolution, Speed Sudoku uniqueness |
| `client/src/engines/__tests__/titleAndHistory.test.js` | 4 | Bot title rejection, human 7-day title save, match history modes, personal bests |
| `client/src/core/__tests__/regressions.test.js` | 6 | Series queue immutability/draw replay, starting player, timeout, Tic-Tac-Toe redo winner, Memory best key |
| `client/src/bots/__tests__/bots.test.js` | 9 | 2048 legal/heuristic moves + monotonicity, Memory LRU eviction, Connect Four hard win, Tic-Tac-Toe safety, Sudoku wrong-cell + 6×6 pacing |
| `server-java/src/test/java/com/rivalryarena/dsa/DsaStructuresTest.java` | 5 | Java DoublyLinkedList, MinHeap, HashMap, Stack, Queue |

Total JS tests: **74**. Java tests: **5**. `vite.config.js` searches `../client/src/**/*.test.js` and `../server/**/*.test.js`, but no `server/**/*.test.js` files exist.

**Coverage boundaries (verified from test imports and suite files)**

- **React views/pages/components:** not covered. No test imports `.jsx` files.
- **REST controllers/routes/services (Java or Node):** not covered. The only Java test is `DsaStructuresTest`; no server-side endpoint or service tests exist.
- **Socket handlers (Java or Node):** not covered.
- **MongoDB-backed integration paths:** not covered. Tests exercise pure JS engine/bot/DSA/series/localStorage modules and standalone Java DSA classes; none connect to MongoDB or start either backend.
- **Covered:** client DSA structures, all 7 engines via contract/determinism/`inspect`, gameplay and bot logic, series logic, local title/history/personal-best storage modules, and the 5 Java DSA structures.

---

## J. Configuration and Development Commands

**Prerequisites**

- Node.js 20+ documented baseline; Vite 6.4.6 declares `^18.0.0 || ^20.0.0 || >=22.0.0`, and `package.json` declares no `engines` field. Tested with Node v25.9.0.
- JDK 17+ (`pom.xml` targets 17; builds/tests succeeded with the installed JDK).
- `server-java/mvnw.cmd` is included. The wrapper JAR is **not** checked into `.mvn/wrapper/` (only `maven-wrapper.properties` is present); the script first uses a cached Apache Maven 3.9.6 under `%USERPROFILE%\.m2\wrapper\dists\...` and otherwise attempts to launch the missing `maven-wrapper.jar`. On Windows, `package.json` and `run-java.bat` invoke commands through `cmd /c` so PowerShell argument parsing does not break them.
- MongoDB is optional for the Java backend (startup ping falls back to in-memory DSA storage). The Node backend starts without MongoDB too, but only in its limited offline mode (ephemeral guests, 503/empty responses); persistence requires MongoDB.

**Commands**

```bash
npm install            # install JS deps
npm run dev            # Vite :5173 + Java Spring Boot :3001
npm run dev:client     # client only
npm run dev:java       # Java backend only (Maven wrapper)
npm run dev:node       # Express backend instead of Java
npm test               # Vitest (74 tests)
npm run build          # production SPA build -> dist/
npm run seed           # Node script: seed MongoDB demo data
npm start              # Node backend production-style start
cd server-java && mvnw.cmd test    # Java DSA tests (Windows)
```

**Important configuration**

- `vite.config.js`: root/proxy/ports/build/test; proxies `/api` only.
- `tailwind.config.js` and `postcss.config.js`: utility theme build.
- `server-java/src/main/resources/application.properties`: port, Mongo URI, log levels.
- `server/config.js`: env names/defaults for the Node backend.
- `vercel.json`: static SPA deploy; no backend.
- Client env override: `VITE_API_URL`. `VITE_WS_URL` is not used.

---

## K. Dependency and Integration Map

```mermaid
flowchart TD
  main[main.jsx<br/>React frontend SPA] --> App[App.jsx]
  App --> Auth[net/AuthContext]
  App --> Sound[audio/SoundContext]
  App --> Nav[components/Nav]
  App --> Pages[pages/*]
  Nav --> HowTo[components/HowToPlay]
  Nav --> AppIcon[components/AppIcon]

  Home[pages/Home] --> Registry[engines/registry]
  Home --> Card[components/GameCard]
  Home --> Art[components/TableArt]
  Card --> AppIcon
  Card --> Art
  Lobby[pages/Lobby] --> Registry
  Lobby --> Rivalry[core/rivalryStorage]
  Lobby --> AppIcon
  Lobby --> Auth

  Match[pages/Match] --> Series[core/series]
  Match --> Registry
  Match --> Views[games/*View]
  Match --> Components[SeriesScore, Timer, DSAInspector, Countdown321, ...]
  Match --> API[net/api]
  Match --> Copy[content/tableCopy]
  Match --> History[core/matchHistoryStorage]
  Match --> Rivalry
  Match --> Bests[core/personalBestStorage]
  Match --> AppIcon

  Profile[pages/Profile] --> Copy
  Profile --> Art
  Profile --> Badge[components/Badge]

  Auth --> API
  Auth --> LS[(browser localStorage)]
  Registry --> Engines[engines/*]
  Registry --> Bots[bots/*]
  Engines --> DSA[dsa/structures]
  Engines --> Random[core/random]
  Bots --> DSA
  Series --> DSA
  Series --> Random

  Rivalry --> LS
  History --> LS
  Bests --> LS

  API -->|/api| Java[Java backend<br/>default]
  API -.->|/api| Node[Node backend<br/>alternative]
  Java --> JDSAs[server-java dsa]
  Node --> DSA
  Java --> Mongo[(MongoDB)]
  Node --> Mongo

  Java -.-> JSOCK[backend socket handlers<br/>no active frontend connection]
  Node -.-> NSOCK[backend Socket.IO relay<br/>no active frontend connection]
```

**Key execution flows**

- **Startup:** `npm run dev` → concurrent Vite (5173) and Spring Boot (3001); Spring pings Mongo and sets connected/fallback mode; the browser loads the SPA and `AuthProvider` obtains a JWT or offline user through REST. No sockets connect.
- **Authentication:** stored token → `/auth/me`; otherwise device token → `/auth/guest`; login/register from Profile replaces the guest token.
- **Local/bot match:** Home/Lobby config → `/play` → `Match` creates series + engine state → per-round actions → `recordRound` → series end → overlays + localStorage records + `POST /matches` for 1v1.
- **Solo run:** game shelf → `/play/:gameId` → solo engine/view → optional auto-play bot → localStorage bests; no match POST.
- **Backend online capability:** external clients could use the Java/Node socket handlers for rooms, relays, and rematches. The current SPA does not implement this flow.
- **Leaderboards:** both backends expose endpoints with different POST paths; the current client has no leaderboard UI.
- **Titles:** local titles are created for human-vs-human local matches; server minting depends on successful match persistence and compatible payload fields.

---

## L. Developer Change Guide

| If you want to... | Files/folders to inspect or modify |
|---|---|
| Add a new game | `client/src/engines/<game>.js`, `client/src/games/<Game>View.jsx`, optional `client/src/bots/`, `engines/registry.js`, `pages/Match.jsx` (`renderGameView`), `components/DSAInspector.jsx`, `content/tableCopy.js`, `components/AppIcon.jsx`, `components/TableArt.jsx`, tests |
| Modify an existing game's rules | Its engine in `client/src/engines/`, its bot in `client/src/bots/`, engine tests |
| Change a game's UI/input | Its view in `client/src/games/`; shared utilities in `tailwind.config.js`, `styles/gameberry.css`, and `index.css` |
| Add an API endpoint | Java: `server-java/src/main/java/com/rivalryarena/controller/` (+ service/repository); Node: `server/routes/` (+ service/model); update `client/src/net/api.js` callers |
| Change authentication | `client/src/net/AuthContext.jsx`, `client/src/net/api.js`, Java `AuthController`/`JwtUtil`, Node `routes/auth.js`/`middleware/auth.js` |
| Modify database models | Java `model/` + `repository/` + `application.properties`; Node `models/`; consider that collection names/shapes differ |
| Change the UI/theme | `tailwind.config.js`, `postcss.config.js`, `client/src/styles/gameberry.css`, `client/src/index.css`, shared components, Tailwind classes in JSX |
| Change responsive behavior | `client/src/index.css`, `Nav.jsx`, `SeriesScore.jsx`, `Match.jsx`, the affected game view, and the relevant `sm:`/`max-width` rules |
| Modify leaderboards | Java `LeaderboardController`/`DataStoreService`; Node `routes/leaderboards.js`/`services/leaderboardService.js`; client currently has no leaderboard UI |
| Change backend socket functionality | Java `websocket/*` and `controller/SocketIoPollingController.java`; Node `sockets/index.js`. The SPA does not participate and Vite does not proxy `/socket.io` |
| Change match/series rules | `client/src/core/series.js`, `pages/Match.jsx`, Java `service/SeriesService.java`, Node `services/seriesService.js` |
| Change 7-day title rules | `client/src/core/rivalryStorage.js`, `components/Badge.jsx`, Java `TitleRulesService`/`SeriesService`, Node `services/titleRules.js`/`seriesService.js` |
| Change match history or personal bests | `client/src/core/matchHistoryStorage.js`, `client/src/core/personalBestStorage.js`, `pages/Profile.jsx` |
| Add or modify tests | `client/src/dsa/__tests__/`, `client/src/engines/__tests__/`, `client/src/core/__tests__/`, `client/src/bots/__tests__/`, `server-java/src/test/java/com/rivalryarena/dsa/`; run `npm test` or `mvnw.cmd test` in `server-java/` |
| Change game selection/lobby config | `pages/Lobby.jsx`, `engines/registry.js`, `components/GameCard.jsx` |
| Change startup/build/deploy | `package.json`, `vite.config.js`, `tailwind.config.js`, `postcss.config.js`, `vercel.json`, `run-*.bat`, `application.properties` |
| Add demo data | `server/scripts/seed.js` (Node/Mongo only; no Java seeder exists) |

---

## Known Issues & Inconsistencies

Verified from source. Items marked **fixed** were real bugs and are kept as a regression record.

1. **OPEN — Client online play was removed.** `client/src/net/socket.js`, the `socket.io-client` dependency, and the Vite `/socket.io` proxy are gone. The SPA has no socket emitters/listeners. Java/Node socket handlers remain for legacy/external clients only.
2. **OPEN — No Snake game exists.** The registry has 7 games; `PROJECT_PLAN.md` and `README.md` describe the 7 implemented games and list Snake Arena only as planned/not implemented. A decorative `snake` emblem id remains in `TableArt.jsx`, `tableCopy.js`, and `Profile.jsx`.
3. **OPEN — Hardcoded JWT secret** in Java `config/JwtUtil.java`, and CORS is fully open in both backends. Not production-safe.
4. **OPEN — Leaderboards are unused by the client.** Both backends expose endpoints with different POST paths, but no UI calls them.
5. **OPEN — Vercel deploys only the SPA.** `/api` calls need a separately hosted backend and `VITE_API_URL`. The SPA never requests `/socket.io`, so no WS environment variable is needed.
6. **OPEN — Engines are not strictly pure.** They return a new top-level object but mutate nested state; the README describes the actual contract.
7. **OPEN — Some code is unused.** `eventBus.js` and Node `soundboardCooldowns` remain unused; Java `CustomStack`/`CustomQueue` are test-only.
8. **OPEN — No `client/public/` assets**, so `/sounds/*.mp3` always 404s and the oscillator fallback is used by design.
9. **FIXED — Backend match payload mismatch.** `Match.jsx` posts a superset with Java fields (`winnerId`, `loserId`, `rounds`, `seriesScore`) and Node fields (`winner`, `finalScore`, `games`, `mode`); both services normalize it.
10. **FIXED — Auth/profile compatibility.** `/auth/me` accepts top-level and `res.user` bodies; Java (`id`/`guest`) and Node (`_id`/`isGuest`) shapes normalize; Profile maps both match shapes and both `id`/`_id`.
11. **FIXED — Guest persistence.** The client sends `deviceToken`/`guestToken`; Java and Node reuse device-bound guests.
12. **FIXED — Title metadata and bot rejection.** Java `SeriesService` writes real per-round game metadata and separates `score`/`seriesScore`; bots are rejected locally and server-side.
13. **FIXED — Responsive layering and mobile overlap.** Navigation and scoreboard stack, boards/controls scale, and `.chassis-texture` sits below modal/overlay layers.
14. **FIXED — Tic-Tac-Toe square resizing.** Fixed 3×3 tracks, constrained SVG marks, and an aspect-locked board keep every square the same height/width before and after moves.
15. **FIXED — Memory key.** `personalBestStorage` and the Inspector use `memory`, matching the registry id.
16. **FIXED — Timer end state.** The displayed clock settles on its final elapsed/remaining value.
17. **FIXED — Terminal boards.** All-safe Minesweeper openings and other terminal-at-creation boards no longer leave rounds stuck.
18. **FIXED — Bot quality and pacing.** 2048 skips no-op moves, Memory LRU keeps one node per face, Connect Four orders centre-first, Tic-Tac-Toe prefers faster wins/slower losses, and Sudoku corrects wrong user entries; solo/race bots honor `delayMs`.
19. **FIXED — Speed Sudoku 6×6.** Header toggle, size, and time limit flow through match config, round start, and rematch.
20. **FIXED — View input gating.** Memory mismatch previews resolve safely and clear timers; Sudoku/Speed Sudoku pads ignore input while disabled.
21. **FIXED — Stale docs/test counts.** README and this document now report **74 JS tests / 5 Java tests**; old 62/71-test, socket-client, emoji-UI, and online-room descriptions were removed.
22. **FIXED — Backend socket framing (legacy only).** Java acknowledgements, duplicate-frame removal, and rematch event emission were corrected; these remain backend-only capabilities and are not used by the current SPA.
23. **FIXED — Race and replay orchestration.** Bot races advance a private board with a `RoboRival: X%` badge, local 2P Minesweeper runs two seeded legs via `HandoverScreen`, draw rounds show replay copy, and personal bests are recorded once per round.
24. **FIXED — Input and help accuracy.** Keyboard shortcuts/Undo/Redo and board gating were corrected, phantom rules/shortcuts removed, DSA Inspector guides/copy updated, and the Nav/AuthContext player toggle removed.

When fixing any of the above, update the relevant section here and re-run `npm test`, `npm run build`, and `mvnw.cmd test` in `server-java/`.
