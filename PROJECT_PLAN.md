# Gameberry — Full Project Plan & Roadmap

A browser-based competitive gaming arena built with React and Vite, with a Java/Spring Boot default backend and an optional Node/Express alternative. It ships seven playable games — Tic-Tac-Toe, Connect Four, Memory Card Flip, Minesweeper Race, Sudoku 9×9, Speed Sudoku, and 2048 Classic — using Data Structures and Algorithms for their mechanics (stacks, queues, hashmaps, heaps, BFS, minimax, backtracking, and seeded shuffles). Games are solo, local two-player, or against computer opponents depending on the title. The app includes Best-of-N series management, local seven-day rivalry titles ("Crushed" / "Crushed by"), player profiles, and an in-game DSA Inspector. Online multiplayer is not currently available in the frontend.

---

## 1. Architectural Principles

1. **Pure Game Engines:**
   - Game rules and state transitions live in standalone modules under `client/src/engines/`; React views under `client/src/games/` only render state and forward actions.
   - Engines expose `create(seed, options)`, `apply(state, action)`, `status(state)`, and `inspect(state)`, with **zero React and zero timers**.
   - Seeded pseudorandom generation (Mulberry32) is used so a given seed reproduces the same initial board where the engine consumes it. Full replay determinism is not claimed for every game or UI flow.
   - Bots live in `client/src/bots/` and read engine state to return moves; they are separate from the engines. The backend does not currently execute game engines.
2. **Series & Rivalry Layer:**
   - The client-side state machine (`client/src/core/series.js`) drives Best-of-2, Best-of-3, and Best-of-5 series, tracking round wins, sudden-death deciders, and draw replays for local and bot matches.
   - Completed series are also submitted to the backend, which persists a `MatchRecord` and can mint or update 7-day titles in title mode.
   - Local rivalry titles are stored in browser `localStorage` for human-vs-human local matches and are filtered on expiry; these are separate from backend title records.
3. **Online Synchronization (planned / backend scaffolding):**
   - The backend includes Socket.io room, move-relay, progress, result, and rematch events, but the current frontend does not connect to them. Online play is not an available UI feature.
   - When implemented, turn-based games would relay action payloads and race games would share a seed and report progress/timestamps; no complex physics sync is planned.

---

## 2. Development Decisions and Architectural Improvements

| Area | Initial Starter Issue | Implemented Decision |
|---|---|---|
| **Title Minting** | Any client could POST and mint a title | Local titles are saved in `localStorage` for human-vs-human title matches; the authenticated backend also mints or updates 7-day titles when a title-mode series is submitted. The backend does not independently verify the series result. |
| **Guest Authentication** | Freeform username could hijack accounts | Device-bound guest token (`ra_guest_device_token`) plus a 30-day JWT session; optional username/password accounts use bcrypt hashes and the same JWT flow. |
| **Series Storage** | 1 database record per individual game | 1 `MatchRecord` per completed series containing the round list (`games[]`) |
| **Leaderboards** | 1 player could flood top 10; variants mixed | Node backend has a unique compound index on `(board, userId)` and replaces only a slower best time; the Java backend stores each submission without a unique index. No active-client anti-cheat enforcement is claimed. |
| **Title Lifecycle** | Instant deletion on expiration | Node backend marks expired titles `expired` and deletes them after a 30-day cleanup window; the Java backend marks in-memory titles expired but has no deletion pass. Client-local titles are filtered by `expiresAt` and not retained. |
| **Architecture** | React views mixed with game rules | Full separation into `engines/` (pure logic) and `games/` (React UI) |

---

## 3. Data Structures & Algorithms (DSA) Matrix

Gameplay structures live in `client/src/dsa/structures.js` and feed the game engines' `inspect()` output in the in-game **DSA Inspector**. Backend structures are separate server-side implementations and are not displayed in the DSA Inspector.

### Frontend / Gameplay

| Structure / Algo | Implemented Use | Engine / Inspector Metrics |
|---|---|---|
| **Stack** | Tic-Tac-Toe `undoStack` / `redoStack`; 2048 snapshot `undoStack` (max 3, includes RNG state); Connect Four 7 column stacks; Connect Four bot search clones columns as stacks | Tic-Tac-Toe moves in stack; 2048 undo count; Connect Four column sizes |
| **Queue** | Minesweeper BFS flood fill (initial safe opening and later reveals); Minesweeper bot work queue over revealed clue cells; series game queue (`client/src/core/series.js`) | Minesweeper peak BFS queue size and last cells visited; series queue is not in the inspector |
| **HashMap** | Memory `cardMap` and `streakMap`; Sudoku 9x9 and Speed Sudoku `rowHash` / `colHash` / `boxHash` conflict counters; Memory bot LRU cache (`HashMap` + `DoublyLinkedList`) | Hash entries, load factor, streak counts, conflict counts |
| **Doubly Linked List** | Memory bot LRU cache for face recency and eviction; no Snake implementation exists | Bot cache is internal; inspector reports card HashMap counts, not list nodes |
| **2D Array / Matrix** | Board/grid state for all 7 games except Memory, which stores its cards in a 1D deck array | Dimensions, filled cells, board-specific counts |
| **Dynamic Array** | Fisher-Yates deck shuffle in Memory; coordinate/candidate shuffles in Minesweeper, Sudoku, and Speed Sudoku | Deck size, filled counts where exposed |
| **Algorithms** | Sudoku 9x9 and Speed Sudoku: recursive backtracking generation with uniqueness checks<br>Connect Four bot: minimax with alpha-beta pruning (depth 2/4/6)<br>Tic-Tac-Toe bot: Hard uses plain minimax (no alpha-beta); Medium uses win/block heuristic; Easy random<br>Minesweeper: BFS flood fill; bot uses queue-based deductions with random fallback<br>2048 bot: heuristic one-ply search; Hard adds second-ply lookahead (no expectimax) | Conflict counts, queue/visited counts, and game-specific state are exposed; recursion depth is not |

### Backend / Server

| Structure / Algo | Node Backend | Java Backend |
|---|---|---|
| **HashMap** | `HashMap` in `server/services/seriesService.js` for the active-title cache; `server/sockets/index.js` for room, presence, and soundboard cooldown registries (socket handlers exist; the frontend does not connect) | `CustomHashMap` in `DataStoreService` for in-memory users, titles, and leaderboard heaps; `RoomRegistry` for WebSocket rooms (not connected to the frontend) |
| **Priority Queue (Binary Heap)** | `PriorityQueue` in `server/services/leaderboardService.js` computes top-10 times using a bounded heap from MongoDB entries | `MinHeapPriorityQueue` in `DataStoreService` stores in-memory entries per board and returns a sorted list, from which the controller takes the first 10; MongoDB query fallback returns sorted entries |
| **Doubly Linked List** | Not used in the Node backend | `DoublyLinkedList` in `DataStoreService` stores in-memory match history |
| **Stack / Queue** | Not used in the Node backend runtime | `CustomStack` and `CustomQueue` exist only as DSA classes and are exercised only by `DsaStructuresTest`; not used at runtime |

Client DSA structures are covered by unit tests in `client/src/dsa/__tests__/`.

---

## 4. Implemented Games Catalog

- **Tic-Tac-Toe (Turn-based):** 3x3 array, undo/redo stacks, local 2-player or bot (Easy random, Medium win/block heuristic, Hard minimax).
- **Connect Four (Turn-based):** 7 column stacks, 2D grid projection, 4-direction win check, local 2-player or alpha-beta bot (depth 2/4/6).
- **Memory Card Flip (Turn-based):** Fisher-Yates shuffle, HashMap card state & combo streaks, 2-player local or LRU-cache bot.
- **Minesweeper Race (Versus):** Seeded mines with pre-revealed safe opening, BFS queue flood-fill ripple, rule-based solver bot; local pass-and-play or bot race.
- **Sudoku 9×9 (Solo):** Backtracking generator with unique solution check, HashMap row/column/box conflict checks, optional paced ghost bot.
- **Speed Sudoku (Solo, 4×4 & 6×6):** 2×2 and 2×3 box geometries, countdown timer, backtracking generation, HashMap conflict checks, paced ghost bot.
- **2048 Classic (Solo):** 4×4 grid, compress-merge-compress row reduction, grid rotation reuse, snapshot undo stack (max 3) with PRNG state, heuristic bot with second-ply lookahead.

---

## 5. Series & Title Rules

**Implemented Local Series Mechanics**
- **Formats:** Single match and Best-of-2/3/5 are selectable in the Lobby; the client state machine (`client/src/core/series.js`) runs the series in the browser.
- **Winning Condition:** First to a strict majority (2 of 3, 3 of 5; a single match is one round).
- **Best-of-2:** If tied 1-1, one sudden-death decider round is queued using the last game.
- **Drawn Rounds:** The first two draws replay the same game with the starting player swapped; a third draw voids the round and adds an extra game.
- **Bots and Solo:** RoboRival Easy/Medium/Hard run as client-side bot modules with difficulty settings. Bot practice never stakes titles; solo puzzle bots run only in the opt-in auto-play demo.

**Local Rivalry Title Handling**
- Human-vs-human local matches with Title Stake enabled save a 7-day title record in `localStorage` (`ra_rivalry_titles_v1`); bot names are rejected and at most 10 non-expired records are kept.
- Local storage removes an opposite-direction record when the other player wins, but does not mark it `reclaimed`; expired records are filtered on read. Local titles are separate from backend title records.

**Backend Persistence and Title Functionality**
- Completed 1v1 series are submitted to `POST /api/matches`; the backend stores one `MatchRecord` per series. Node requires JWT auth on this route; Java accepts the request without an auth check. Failures fall back to local history.
- In title mode, backend rules mint a 7-day title, renew an existing title on a repeat win, or mark the holder's title `reclaimed` and mint a new one when the holder loses. Node also exposes an admin cleanup endpoint that marks expired titles and deletes those expired for more than 30 days; Java marks in-memory titles expired on read and has no deletion endpoint.
- The backend trusts the submitted series payload and does not replay or independently validate the games. Bot practice is excluded from title minting by client payload and title checks.

**Planned / Unavailable Online Functionality**
- Online multiplayer is not implemented in the frontend: there is no Socket.io client connection or online lobby.
- Backend socket handlers (Node Socket.io and Java WebSocket) provide room, move/progress relay, rematch, and disconnect notifications as scaffolding, but there is no 30-second disconnect timer or forfeit-on-leave implementation. Online title staking is not an active feature.

---

## 6. Development History and Current Implementation Status

**Original Build Plan (historical)**
The original sequence was: foundation and fixes → accounts and profiles → server title rules → playable slice (Tic-Tac-Toe, Connect Four) → Minesweeper → Sudoku/Speed Sudoku → Memory and 2048 → Snake Arena → solo mode and leaderboards → online play → polish → hardening. Snake Arena and online play were planned but never implemented in the frontend; leaderboard UI and server cleanup automation remain incomplete.

**Implemented**
- Seven games and views: Tic-Tac-Toe, Connect Four, Memory Card Flip, Minesweeper Race, Sudoku 9×9, Speed Sudoku, and 2048 Classic.
- Local 2-player (pass-and-play for Minesweeper Race) and computer-opponent play for Tic-Tac-Toe, Connect Four, Memory Card Flip, and Minesweeper Race; solo play for Sudoku 9×9, Speed Sudoku, and 2048 Classic, with opt-in bot demos.
- Client series management (single, Best-of-2/3/5), draw replays/voiding, local match history, personal bests, local 7-day titles, player profiles, and the DSA Inspector.
- Guest device-token auth plus register/login, Node seed script, and unit tests for DSA structures, engines, bots, and series rules.

**Partially Implemented**
- Node and Java backends expose auth, match persistence, title, and leaderboard endpoints, but the frontend only consumes auth, match submission, and profile reads; there is no leaderboard UI.
- Node has a unique leaderboard index and a title cleanup endpoint; Java lacks both. Registered profiles load server titles/matches, while guests use local storage.
- Socket handlers exist in both backends but no frontend connects to them.

**Planned / Not Implemented**
- Online multiplayer frontend, disconnect/forfeit rules, and online title staking.
- Snake Arena (not implemented).
- Leaderboard UI and automated title cleanup scheduling.
