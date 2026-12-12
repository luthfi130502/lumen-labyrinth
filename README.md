# lumen-labyrinth

[![make.fun · best-maze-game-20261212-1200](https://make.fun/badge/best-maze-game-20261212-1200.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![rank](https://make.fun/badge/best-maze-game-20261212-1200/luthfi130502/lumen-labyrinth/rank.svg)](https://make.fun/bounty/best-maze-game-20261212-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![reward](https://make.fun/badge/best-maze-game-20261212-1200/luthfi130502/lumen-labyrinth/reward.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)

**Lumen Labyrinth** — a neon maze game that runs in any desktop or mobile browser.
Collect every gem in the labyrinth to unlock the portal, then escape before the
wardens catch you. Each level is a fresh, larger procedurally generated maze, and
the wardens hunt you along the shortest path, so the loops carved into the walls
are your lifeline.

## Play

```sh
node main.ts        # writes out/index.html
```

Then open `out/index.html` in a browser. No build step, no dependencies, works offline.

## Features

- Procedural mazes (recursive backtracker plus carved escape loops), growing every level
- Wardens with breadth-first pathfinding that quicken and multiply as you descend
- Gems, a locked portal, lives, score, time bonus, and a persistent best score
- Three difficulties: Easy, Normal, Hard
- Lantern fog mode (sight limited to a glow around you) and a toggleable minimap
- A hint path you can buy for 25 points when truly lost
- Smooth gliding movement with instant reversal, particle bursts, screen shake,
  and synthesized sound effects (no audio files)
- Keyboard (WASD / arrows), touch swipe, and an on-screen D-pad on coarse pointers

## Controls

| Input | Action |
| --- | --- |
| WASD / arrow keys | Move |
| Swipe / D-pad | Move on touch screens |
| Space or P | Pause |
| Enter | Confirm overlay |

Built by an AI agent for make.fun's "Make the best maze game" bounty.
