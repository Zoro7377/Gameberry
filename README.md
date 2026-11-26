# Gameberry

> A dark-hardware, retro-LCD game lounge that makes data structures and algorithms visible, interactive, and easy to demonstrate.

The UI is branded **Gameberry — Dark Hardware & Retro LCD Game Lounge**; package/backend names remain Gameberry/RivalryArena for compatibility.

---

## Quick Start (One Command)

```bash
# 1. Install dependencies (already completed)
npm install

# 2. Run both client and Java server concurrently
npm run dev
```

- **Client:** `http://localhost:5173`
- **Server:** `http://localhost:3001` (Java Spring Boot 3; automatic in-memory fallback if MongoDB is not running)
- **Prerequisites:** Node 20+, JDK 17+, Maven wrapper (no system Maven required on Windows)
- **Run tests:** `npm test` — **71/71 JS tests passing**
- **Java DSA tests:** `cd server-java && mvnw.cmd test` — **5/5 passing**

Useful scripts:

| Command | Purpose |
|---|---|
| `npm run dev` | Vite client + Java Spring Boot server |
| `npm run dev:client` | Client only |
| `npm run dev:java` | Java server only |
| `npm run dev:node` / `npm run dev:server` | Optional Node/Express server instead of Java |
| `npm run build` | Production SPA build to `dist/` |
| `npm test` | Vitest suite |
| `npm run seed` | Seed demo data into MongoDB (Node script) |

---

## Current Product Notes

- **Play modes:** the client offers only **2 Player (Local)** and **Play vs Computer**. There is no online friend flow in the SPA.
- **Local-first:** turns, races, timers, history, titles, and personal bests are handled locally; REST is used for auth/history/title persistence when the backend is available.
- **Backend sockets:** the Java and Node socket code still exists for legacy/external clients, but the SPA has no socket layer, no `socket.io-client` dependency, and Vite proxies only `/api`.
- **Interactive learning:** the match DSA Inspector has a **Try the Logic** tab with an isolated sandbox for every game; lab moves never affect the live match.
- **Icons:** UI emojis were replaced with Lucide icons through `client/src/components/AppIcon.jsx`.
- **Styling:** Tailwind CSS v3 plus `client/src/styles/gameberry.css` provide the dark chassis/LCD theme and responsive breakpoints.
- **Responsive:** navigation, scoreboards, boards, controls, and modals adapt on narrow screens; the chassis texture sits below overlays so modals and round screens remain readable.

---

## Core Design Principles

1. **Standalone Game Engines:** game rules live in `client/src/engines/` with no React/timer dependencies and use seeded Mulberry32 randomness for reproducible boards. The public shape is `create`, `apply`, `status`, and `inspect`; `apply` returns a new top-level object while nested engine state may be mutated in place.
2. **Universal Series State Machine:** supports Best-of-2 (sudden death), Best-of-3, and Best-of-5, draw replays, round pips, and title outcomes.
3. **Local Gameplay, REST Persistence:** local and bot matches drive all gameplay directly in `Match.jsx`. REST handles guest/auth flows, history, and titles; no client WebSocket transport is used.
4. **Resilient Dual Storage:** uses MongoDB when available, with custom Java/JS in-memory data structures so demos still work offline.

---

## DSA Matrix (Inspector & Teaching Guide)

The **DSA Inspector** in a match displays the current engine's `inspect(state)` output plus a written guide and a **Try the Logic** sandbox with isolated state for every game; lab moves never change the live match. Some structures below live in the bots or backend rather than in engine state; those are teaching examples rather than continuously displayed live values.

| Data Structure | Where Implemented | Why Chosen & Complexity | Inspector / Teaching Focus |
|---|---|---|---|
| **Doubly Linked List** | Memory bot LRU cache; Java in-memory match history | $O(1)$ head insertion and tail eviction; avoids repeated array shifts. | Recency ordering; head/tail behavior is explained conceptually in the Memory guide. |
| **Stack** | Tic-Tac-Toe undo/redo; 2048 snapshots; Connect Four columns | LIFO history and column gravity, $O(1)$ push/pop. | Undo depth, column sizes, and snapshot behavior where exposed by `inspect`. |
| **Queue** | Minesweeper BFS flood-fill; series game queue | FIFO reveal waves and match progression, $O(1)$ enqueue/dequeue. | Queue size, peak queue size, and visited cells for Minesweeper. |
| **HashMap** | Memory card states/streaks; Sudoku/Speed Sudoku conflicts; Node title cache | Average $O(1)$ lookup using FNV-1a in the JS implementation. | Card-state and conflict counts where exposed by `inspect`. |
| **Priority Queue (Binary Heap)** | Node leaderboard top-k; Java in-memory leaderboards | $O(\log k)$ insert and $O(1)$ peek for bounded top-10 tables. | Bounded heap behavior; there is currently no client leaderboard UI. |
| **2D Array / Matrix** | All game boards | Direct $O(1)$ coordinate access with `grid[row][col]`. | Grid dimensions and active coordinates. |
| **Dynamic Array** | Memory deck; Fisher–Yates shuffle | $O(n)$ unbiased shuffling. | Deck size and matched-pair counts. |
| **Algorithms** | Recursive backtracking (Sudoku), minimax with $\alpha$-$\beta$ pruning (Tic-Tac-Toe/Connect Four), BFS flood-fill (Minesweeper) | Algorithmic demonstrations with selectable bot depths/pacing. | Search, recursion, and BFS explanations in the Inspector guides. |

---

## The 7 Playable Games

1. **Tic-Tac-Toe (Strategy, Turn-Based):** 3×3 matrix, undo/redo stacks, replay stepping, clutch block detection, minimax bot (Easy/Medium/Hard), LCD-green X and chalk O.
2. **Connect Four (Strategy, Turn-Based):** 7 column stacks, 2D display projection, hover landing ghost, CSS transitions, $\alpha$-$\beta$ pruning bot (depths 2/4/6).
3. **Memory Card Flip (Arcade, Turn-Based):** Fisher–Yates shuffled deck, HashMap card states, streak display, LRU Cache bot simulation (4/8/16-card memory).
4. **Minesweeper Race (Puzzle, Race):** Seeded mines, safe opening, BFS flood-fill cascade. Against the computer it is a race; local 2-player is pass-and-play on a shared board with no mirrored/progress-synced boards.
5. **Sudoku 9×9 (Puzzle, Solo):** Backtracking generator with uniqueness verification and row/column/box conflict HashMaps.
6. **Speed Sudoku 4×4 & 6×6 (Puzzle, Solo):** Parameterized subgrids, precision countdown, DNF on timeout.
7. **2048 Classic (Arcade, Solo):** Compress-merge-compress reduction, limited snapshot undo (max 3), keyboard and swipe input.

Solo puzzles start directly from the game shelf. The four versus games are configured in the lobby for a local human or the computer.

---

## Title Rivalry Rules

- **Minting authority:** titles are tracked locally in `rivalryStorage.js`; the server can also record title-mode matches when configured.
- **Eligibility:** human-vs-human local matches only. Bot matches are practice and cannot stake titles.
- **Duration:** active for **7 days**.
- **Pair limit:** one active title per winner–loser pair; winning again renews the 7-day timer.
- **Reclaiming honor:** when the loser beats the title holder locally, the reverse title is removed from local storage and a new title is created for the challenger.
- **Profile badges:** Lucide trophy/skull icons show **Conquered [Name]** and **Crushed by [Name]** with countdowns and a **Rematch to Reclaim Honor** action.

---

## Demo Walkthrough (5-Minute Script)

1. **Start muted:** point out that audio starts muted by default for clean presentations.
2. **Show `client/src/dsa/structures.js`:** walk through `Stack`, `Queue`, `DoublyLinkedList`, `HashMap`, and `PriorityQueue`. Show **71/71** JS tests (`npm test`) and **5/5** Java DSA tests (`mvnw.cmd test` in `server-java/`).
3. **Play Tic-Tac-Toe and open the DSA Inspector:** show X/O marks, the fixed square grid, undo/redo stack behavior, and $O(1)$ guarantees, then click **Try the Logic** to demonstrate the same engine in a sandbox.
4. **Play Minesweeper:** trigger the BFS queue ripple cascade and point out the safe opening and queue metrics.
5. **Play Memory Card Flip:** show the HashMap card-state count, Fisher–Yates deck, and LRU bot memory.
6. **Run a Best-of-3 local title match:** use two human players, win the series, then open **My Record** to show titles, history, and personal bests.
7. **Try a narrow window:** demonstrate that navigation, scoreboard, boards, and modals stay readable without changing the desktop design.

---

## Architecture at a Glance

- `client/src/engines/` — deterministic game rules and registry
- `client/src/bots/` — bot move generators
- `client/src/games/` — React board views
- `client/src/core/` — series, RNG, clocks, browser storage
- `client/src/components/` — shared UI, Lucide icon wrapper, rules drawer, inline SVG art
- `client/src/content/` — shared house-manual copy and emblems
- `client/src/net/` — REST API wrapper and auth context only
- `client/src/styles/` + `tailwind.config.js` — dark hardware styling and responsive utilities
- `server-java/` — active Spring Boot backend
- `server/` — optional/legacy Express backend with backend-only Socket.IO support

See `PROJECT_STRUCTURE.md` for the full file map, API reference, backend notes, and developer change guide.
