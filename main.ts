// Lumen Labyrinth — a neon maze game.
// Running this file writes the playable game to the output directory
// (MAKEFUN_OUTPUT_DIR when the grader sets it, otherwise ./out).
// The output is fully deterministic: same input, same bytes, every run.
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const page = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<title>Lumen Labyrinth — a neon maze game</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { height: 100%; }
  body {
    font-family: "Segoe UI", system-ui, -apple-system, Roboto, Helvetica, Arial, sans-serif;
    background: radial-gradient(1200px 800px at 50% -10%, #1d2b53 0%, #0b1026 55%, #05070f 100%);
    color: #e8ecff; display: flex; flex-direction: column; align-items: center;
    min-height: 100%; padding: 14px 10px 22px; overflow-x: hidden;
  }
  h1 {
    font-size: clamp(26px, 5vw, 42px); letter-spacing: 3px; font-weight: 800;
    background: linear-gradient(90deg, #7df9ff, #b18cff, #ff7ad9);
    -webkit-background-clip: text; background-clip: text; color: transparent;
    text-shadow: 0 0 26px rgba(125, 249, 255, 0.18); text-align: center;
  }
  .tagline { color: #9aa7d9; font-size: 14px; margin: 4px 0 12px; text-align: center; }
  #hud {
    display: flex; flex-wrap: wrap; gap: 8px; justify-content: center;
    margin-bottom: 10px; max-width: 760px;
  }
  .chip {
    background: rgba(23, 32, 71, 0.85); border: 1px solid #33448c; border-radius: 999px;
    padding: 5px 14px; font-size: 14px; font-variant-numeric: tabular-nums; white-space: nowrap;
  }
  .chip b { color: #7df9ff; }
  #stage { position: relative; width: min(94vw, 640px); }
  canvas {
    width: 100%; height: auto; display: block; border-radius: 14px;
    border: 2px solid #33448c; box-shadow: 0 18px 50px rgba(0, 0, 0, 0.55), 0 0 34px rgba(80, 110, 255, 0.22);
    background: #0a0f24; touch-action: none;
  }
  #overlay {
    position: absolute; inset: 0; display: none; flex-direction: column; gap: 10px;
    align-items: center; justify-content: center; text-align: center; padding: 20px;
    background: rgba(5, 8, 22, 0.82); border-radius: 14px; backdrop-filter: blur(3px);
  }
  #overlay h2 { font-size: clamp(24px, 5vw, 36px); letter-spacing: 1px; }
  #overlay p { color: #c3cdf5; max-width: 420px; line-height: 1.5; }
  .controls { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin-top: 12px; }
  button {
    font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; color: #e8ecff;
    background: linear-gradient(180deg, #2a3a85, #1b2760); border: 1px solid #46579f;
    border-radius: 10px; padding: 8px 16px; transition: transform 0.06s ease, filter 0.15s ease;
  }
  button:hover { filter: brightness(1.18); }
  button:active { transform: translateY(1px) scale(0.98); }
  button.primary { background: linear-gradient(180deg, #0e7490, #155e75); border-color: #22d3ee; }
  button.on { background: linear-gradient(180deg, #6d28d9, #4c1d95); border-color: #a78bfa; }
  select {
    font: inherit; font-size: 14px; font-weight: 600; color: #e8ecff; cursor: pointer;
    background: #1b2760; border: 1px solid #46579f; border-radius: 10px; padding: 8px 10px;
  }
  #dpad { display: none; margin-top: 14px; grid-template-columns: repeat(3, 58px); grid-template-rows: repeat(3, 58px); gap: 6px; }
  #dpad button { font-size: 22px; padding: 0; border-radius: 14px; }
  @media (pointer: coarse) { #dpad { display: grid; } }
  .help { color: #8b97c9; font-size: 13px; line-height: 1.65; max-width: 640px; text-align: center; margin-top: 14px; }
  .help b { color: #c3cdf5; }
  kbd {
    background: #1b2760; border: 1px solid #46579f; border-bottom-width: 3px; border-radius: 5px;
    padding: 0 6px; font-family: inherit; font-size: 12px;
  }
</style>
</head>
<body>
<h1>LUMEN LABYRINTH</h1>
<p class="tagline">Grab every gem, dodge the wardens, and escape through the portal.</p>
<div id="hud">
  <span class="chip">Level <b id="hudLevel">1</b></span>
  <span class="chip">Score <b id="hudScore">0</b></span>
  <span class="chip">Gems <b id="hudGems">0/0</b></span>
  <span class="chip">Lives <b id="hudLives">3</b></span>
  <span class="chip">Time <b id="hudTime">0:00</b></span>
  <span class="chip">Best <b id="hudBest">0</b></span>
</div>
<div id="stage">
  <canvas id="game" width="640" height="640"></canvas>
  <div id="overlay">
    <h2 id="ovTitle">Ready?</h2>
    <p id="ovText"></p>
    <button id="ovButton" class="primary">Start</button>
  </div>
</div>
<div class="controls">
  <select id="difficulty" title="Difficulty">
    <option value="easy">Easy</option>
    <option value="normal" selected>Normal</option>
    <option value="hard">Hard</option>
  </select>
  <button id="btnNew" class="primary">New run</button>
  <button id="btnPause">Pause</button>
  <button id="btnFog">Lantern fog</button>
  <button id="btnMap">Minimap</button>
  <button id="btnSound" class="on">Sound</button>
  <button id="btnHint">Hint path</button>
</div>
<div id="dpad">
  <span></span><button data-dir="up" aria-label="Up">&#9650;</button><span></span>
  <button data-dir="left" aria-label="Left">&#9664;</button><span></span><button data-dir="right" aria-label="Right">&#9654;</button>
  <span></span><button data-dir="down" aria-label="Down">&#9660;</button><span></span>
</div>
<p class="help">
  Move with <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or the arrow keys, swipe on touch screens,
  or use the on-screen pad. Collect all gems to unlock the portal, then step in to clear the level.
  Wardens hunt you through the corridors &mdash; touching one costs a life.
  <b>Lantern fog</b> limits your sight to a glow around you; <b>Hint path</b> briefly shows the way out (costs 25 points).
  Every level is a fresh, larger maze. How deep can you go?
</p>
<script>
"use strict";
// ---------- deterministic RNG (mulberry32) ----------
function makeRng(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- maze generation: recursive backtracker + a few loops ----------
function generateMaze(cols, rows, rng) {
  const cells = [];
  for (let y = 0; y < rows; y++) {
    const row = [];
    for (let x = 0; x < cols; x++) {
      row.push({ x: x, y: y, walls: [true, true, true, true], seen: false });
    }
    cells.push(row);
  }
  const dirs = [
    { dx: 0, dy: -1, wall: 0, opp: 2 },
    { dx: 1, dy: 0, wall: 1, opp: 3 },
    { dx: 0, dy: 1, wall: 2, opp: 0 },
    { dx: -1, dy: 0, wall: 3, opp: 1 }
  ];
  const stack = [cells[0][0]];
  cells[0][0].seen = true;
  while (stack.length > 0) {
    const cur = stack[stack.length - 1];
    const options = [];
    for (const d of dirs) {
      const nx = cur.x + d.dx;
      const ny = cur.y + d.dy;
      if (nx >= 0 && ny >= 0 && nx < cols && ny < rows && !cells[ny][nx].seen) {
        options.push({ d: d, cell: cells[ny][nx] });
      }
    }
    if (options.length === 0) {
      stack.pop();
      continue;
    }
    const pick = options[Math.floor(rng() * options.length)];
    cur.walls[pick.d.wall] = false;
    pick.cell.walls[pick.d.opp] = false;
    pick.cell.seen = true;
    stack.push(pick.cell);
  }
  // Knock down a handful of extra walls so chases have escape loops.
  const loops = Math.floor(cols * rows * 0.045);
  for (let i = 0; i < loops; i++) {
    const x = Math.floor(rng() * cols);
    const y = Math.floor(rng() * rows);
    const d = dirs[Math.floor(rng() * 4)];
    const nx = x + d.dx;
    const ny = y + d.dy;
    if (nx >= 0 && ny >= 0 && nx < cols && ny < rows) {
      cells[y][x].walls[d.wall] = false;
      cells[ny][nx].walls[d.opp] = false;
    }
  }
  return cells;
}

// Breadth-first shortest path between two cells; returns list of cells.
function findPath(cells, cols, rows, sx, sy, tx, ty) {
  const key = function (x, y) { return y * cols + x; };
  const prev = new Map();
  const queue = [[sx, sy]];
  prev.set(key(sx, sy), null);
  const dirs = [
    { dx: 0, dy: -1, wall: 0 }, { dx: 1, dy: 0, wall: 1 },
    { dx: 0, dy: 1, wall: 2 }, { dx: -1, dy: 0, wall: 3 }
  ];
  let head = 0;
  while (head < queue.length) {
    const cur = queue[head++];
    if (cur[0] === tx && cur[1] === ty) break;
    for (const d of dirs) {
      if (cells[cur[1]][cur[0]].walls[d.wall]) continue;
      const nx = cur[0] + d.dx;
      const ny = cur[1] + d.dy;
      if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
      if (!prev.has(key(nx, ny))) {
        prev.set(key(nx, ny), cur);
        queue.push([nx, ny]);
      }
    }
  }
  if (!prev.has(key(tx, ty))) return [];
  const path = [];
  let cur = [tx, ty];
  while (cur) {
    path.push(cur);
    cur = prev.get(key(cur[0], cur[1]));
  }
  path.reverse();
  return path;
}

// ---------- game state ----------
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const DIFFS = {
  easy:   { base: 9,  grow: 1, wardens: 1, wardenEvery: 2, speed: 1.9, gems: 3, lives: 4 },
  normal: { base: 11, grow: 2, wardens: 1, wardenEvery: 2, speed: 2.45, gems: 4, lives: 3 },
  hard:   { base: 13, grow: 2, wardens: 2, wardenEvery: 1, speed: 3.05, gems: 5, lives: 3 }
};
const state = {
  mode: "menu",           // menu | playing | paused | levelclear | gameover
  difficulty: "normal",
  level: 1, score: 0, lives: 3, elapsed: 0,
  cols: 11, rows: 11, cells: null,
  player: null, wardens: [], gems: [], portal: null,
  gemsTaken: 0, fog: false, minimap: false, sound: true,
  hintUntil: 0, hintPath: [], particles: [], trail: [],
  shake: 0, flash: 0, runSeed: 1,
  best: Number(localStorage.getItem("lumen-best") || 0)
};

function levelSeed() {
  return (state.runSeed * 1000003 + state.level * 9176 + state.difficulty.length * 131) >>> 0;
}

function setupLevel() {
  const cfg = DIFFS[state.difficulty];
  const size = Math.min(31, cfg.base + (state.level - 1) * cfg.grow);
  state.cols = size;
  state.rows = size;
  const rng = makeRng(levelSeed());
  state.cells = generateMaze(size, size, rng);
  state.player = { cx: 0, cy: 0, px: 0.5, py: 0.5, dir: null, want: null, speed: 5.2 };
  state.portal = { cx: size - 1, cy: size - 1 };
  // Scatter gems on cells far from the start, spread apart from each other.
  const gemCount = cfg.gems + Math.min(4, Math.floor(state.level / 2));
  state.gems = [];
  let guard = 0;
  while (state.gems.length < gemCount && guard++ < 600) {
    const gx = Math.floor(rng() * size);
    const gy = Math.floor(rng() * size);
    if (gx + gy < Math.floor(size * 0.7)) continue;
    if (gx === state.portal.cx && gy === state.portal.cy) continue;
    let tooClose = false;
    for (const g of state.gems) {
      if (Math.abs(g.cx - gx) + Math.abs(g.cy - gy) < 4) tooClose = true;
    }
    if (!tooClose) state.gems.push({ cx: gx, cy: gy, taken: false, phase: rng() * 6.28 });
  }
  state.gemsTaken = 0;
  // Wardens spawn in far corners and hunt by shortest path.
  const wardenCount = Math.min(6, cfg.wardens + Math.floor((state.level - 1) / cfg.wardenEvery));
  const corners = [
    [size - 1, 0], [0, size - 1], [size - 1, Math.floor(size / 2)],
    [Math.floor(size / 2), size - 1], [size - 2, size - 2], [Math.floor(size / 2), 0]
  ];
  state.wardens = [];
  for (let i = 0; i < wardenCount; i++) {
    const c = corners[i % corners.length];
    state.wardens.push({
      cx: c[0], cy: c[1], px: c[0] + 0.5, py: c[1] + 0.5,
      path: [], repath: i * 0.13,
      // Wardens quicken each level but stay escapable: the player glides at 5.2 cells/s.
      speed: Math.min(4.0, cfg.speed * (1 + state.level * 0.045)), stun: 0
    });
  }
  state.hintPath = [];
  state.hintUntil = 0;
  state.particles = [];
  state.trail = [];
  updateHud();
}

function newRun() {
  const cfg = DIFFS[state.difficulty];
  state.level = 1;
  state.score = 0;
  state.lives = cfg.lives;
  state.elapsed = 0;
  state.runSeed = (Math.random() * 1000000000) >>> 0;
  setupLevel();
  state.mode = "playing";
  hideOverlay();
}

// ---------- tiny synth for sound effects ----------
let audioCtx = null;
function beep(freq, dur, type, gain) {
  if (!state.sound) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const amp = audioCtx.createGain();
    osc.type = type || "sine";
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain || 0.08, audioCtx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    osc.connect(amp).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  } catch (err) { /* sound is optional */ }
}
function jingle(notes, step) {
  notes.forEach(function (n, i) {
    setTimeout(function () { beep(n, 0.16, "triangle", 0.09); }, i * (step || 90));
  });
}

// ---------- particles ----------
function burst(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = 0.6 + Math.random() * 2.4;
    state.particles.push({
      x: x, y: y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
      life: 0.45 + Math.random() * 0.4, maxLife: 0.85, color: color,
      size: 0.03 + Math.random() * 0.05
    });
  }
}

// ---------- movement helpers ----------
const VECTORS = {
  up: { dx: 0, dy: -1, wall: 0 }, right: { dx: 1, dy: 0, wall: 1 },
  down: { dx: 0, dy: 1, wall: 2 }, left: { dx: -1, dy: 0, wall: 3 }
};
function canMove(cx, cy, dirName) {
  const v = VECTORS[dirName];
  if (!v) return false;
  if (state.cells[cy][cx].walls[v.wall]) return false;
  const nx = cx + v.dx;
  const ny = cy + v.dy;
  return nx >= 0 && ny >= 0 && nx < state.cols && ny < state.rows;
}

// Smooth grid movement: the actor glides cell to cell, turning at centres.
function stepActor(actor, dt) {
  let remaining = actor.speed * dt;
  let guard = 0;
  while (remaining > 0 && guard++ < 8) {
    const centreX = actor.cx + 0.5;
    const centreY = actor.cy + 0.5;
    const atCentre = Math.abs(actor.px - centreX) < 0.001 && Math.abs(actor.py - centreY) < 0.001;
    if (atCentre) {
      if (actor.want && canMove(actor.cx, actor.cy, actor.want)) actor.dir = actor.want;
      if (!actor.dir || !canMove(actor.cx, actor.cy, actor.dir)) {
        actor.dir = null;
        break;
      }
      const v = VECTORS[actor.dir];
      actor.cx += v.dx;
      actor.cy += v.dy;
    }
    const targetX = actor.cx + 0.5;
    const targetY = actor.cy + 0.5;
    const dx = targetX - actor.px;
    const dy = targetY - actor.py;
    const dist = Math.hypot(dx, dy);
    if (dist <= remaining) {
      actor.px = targetX;
      actor.py = targetY;
      remaining -= dist;
    } else {
      actor.px += (dx / dist) * remaining;
      actor.py += (dy / dist) * remaining;
      remaining = 0;
    }
  }
}

function updatePlayer(dt) {
  const p = state.player;
  stepActor(p, dt);
  state.trail.push({ x: p.px, y: p.py, life: 0.35 });
  if (state.trail.length > 26) state.trail.shift();
  // Gem pickup.
  for (const g of state.gems) {
    if (!g.taken && g.cx === p.cx && g.cy === p.cy &&
        Math.hypot(p.px - (g.cx + 0.5), p.py - (g.cy + 0.5)) < 0.42) {
      g.taken = true;
      state.gemsTaken++;
      state.score += 100;
      burst(g.cx + 0.5, g.cy + 0.5, "#ffd166", 16);
      beep(880 + state.gemsTaken * 90, 0.14, "triangle", 0.09);
      if (state.gemsTaken === state.gems.length) {
        jingle([660, 880, 1320], 80);
        burst(state.portal.cx + 0.5, state.portal.cy + 0.5, "#7df9ff", 26);
      }
      updateHud();
    }
  }
  // Portal escape, once every gem is in hand.
  if (state.gemsTaken === state.gems.length &&
      p.cx === state.portal.cx && p.cy === state.portal.cy &&
      Math.hypot(p.px - (p.cx + 0.5), p.py - (p.cy + 0.5)) < 0.3) {
    levelClear();
  }
}

function updateWardens(dt) {
  const p = state.player;
  for (const w of state.wardens) {
    if (w.stun > 0) { w.stun -= dt; continue; }
    w.repath -= dt;
    if (w.repath <= 0) {
      w.repath = 0.45;
      w.path = findPath(state.cells, state.cols, state.rows, w.cx, w.cy, p.cx, p.cy);
    }
    // Follow the path one cell at a time using the same glide as the player.
    if (w.path.length > 1) {
      const next = w.path[1];
      const dx = next[0] - w.cx;
      const dy = next[1] - w.cy;
      w.want = dx === 1 ? "right" : dx === -1 ? "left" : dy === 1 ? "down" : "up";
      if (Math.abs(w.px - (w.cx + 0.5)) < 0.001 && Math.abs(w.py - (w.cy + 0.5)) < 0.001) {
        w.path.shift();
      }
    } else {
      w.want = null;
    }
    stepActor(w, dt);
    // Capture check.
    if (Math.hypot(w.px - p.px, w.py - p.py) < 0.46) {
      caught(w);
      return;
    }
  }
}

function caught(warden) {
  state.lives--;
  state.shake = 0.35;
  state.flash = 0.3;
  burst(state.player.px, state.player.py, "#ff5470", 24);
  beep(160, 0.35, "sawtooth", 0.1);
  updateHud();
  if (state.lives <= 0) {
    gameOver();
    return;
  }
  // Send the player back to the entrance and stun every warden briefly.
  state.player.cx = 0;
  state.player.cy = 0;
  state.player.px = 0.5;
  state.player.py = 0.5;
  state.player.dir = null;
  state.player.want = null;
  for (const w of state.wardens) w.stun = 1.6;
  warden.stun = 2.2;
}

function levelClear() {
  const timeBonus = Math.max(0, 600 - Math.floor(state.elapsed) * 2);
  const levelBonus = 250 + state.level * 50;
  state.score += levelBonus + timeBonus;
  let lifeNote = "";
  if (state.level % 3 === 0 && state.lives < 5) {
    state.lives++;
    lifeNote = " Bonus life earned!";
  }
  burst(state.portal.cx + 0.5, state.portal.cy + 0.5, "#b18cff", 40);
  jingle([523, 659, 784, 1046], 95);
  state.mode = "levelclear";
  saveBest();
  updateHud();
  showOverlay(
    "Level " + state.level + " cleared!",
    "Level bonus " + levelBonus + " + time bonus " + timeBonus +
      ". Score so far: " + state.score + "." + lifeNote +
      " The next labyrinth is bigger, and its wardens are quicker.",
    "Enter level " + (state.level + 1),
    function () {
      state.level++;
      state.elapsed = 0;
      setupLevel();
      state.mode = "playing";
      hideOverlay();
    }
  );
}

function gameOver() {
  state.mode = "gameover";
  saveBest();
  jingle([392, 330, 262, 196], 130);
  showOverlay(
    "The wardens got you",
    "You reached level " + state.level + " with a score of " + state.score +
      ". Best score: " + state.best + ".",
    "Play again",
    newRun
  );
}

function saveBest() {
  if (state.score > state.best) {
    state.best = state.score;
    localStorage.setItem("lumen-best", String(state.best));
  }
}

// ---------- rendering ----------
function draw(now) {
  const W = canvas.width;
  const cell = W / state.cols;
  ctx.save();
  if (state.shake > 0) {
    const s = state.shake * 14;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  // Floor: soft checkerboard with a vignette.
  for (let y = 0; y < state.rows; y++) {
    for (let x = 0; x < state.cols; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? "#101736" : "#0c122c";
      ctx.fillRect(x * cell, y * cell, cell + 1, cell + 1);
    }
  }
  // Hint path, when bought.
  if (now < state.hintUntil && state.hintPath.length > 1) {
    ctx.strokeStyle = "rgba(125, 249, 255, 0.75)";
    ctx.lineWidth = Math.max(2, cell * 0.14);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.setLineDash([cell * 0.22, cell * 0.18]);
    ctx.beginPath();
    state.hintPath.forEach(function (pt, i) {
      const px = (pt[0] + 0.5) * cell;
      const py = (pt[1] + 0.5) * cell;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    });
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // Portal: a swirling ring, grey while locked, bright once open.
  const portalOpen = state.gemsTaken === state.gems.length;
  const pcx = (state.portal.cx + 0.5) * cell;
  const pcy = (state.portal.cy + 0.5) * cell;
  const pulse = 1 + Math.sin(now * 0.005) * 0.08;
  ctx.save();
  ctx.translate(pcx, pcy);
  ctx.rotate(now * (portalOpen ? 0.0022 : 0.0004));
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.strokeStyle = portalOpen
      ? ["#7df9ff", "#b18cff", "#ff7ad9"][i]
      : ["#3d4670", "#333c61", "#2b3354"][i];
    ctx.lineWidth = Math.max(2, cell * 0.09);
    ctx.arc(0, 0, cell * 0.34 * pulse - i * cell * 0.09, i * 2.1, i * 2.1 + 4.4);
    ctx.stroke();
  }
  ctx.restore();
  if (!portalOpen) {
    ctx.fillStyle = "#8b97c9";
    ctx.font = "bold " + Math.max(10, cell * 0.34) + "px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(state.gems.length - state.gemsTaken), pcx, pcy + 1);
  }
  // Gems: bobbing diamonds with a sparkle.
  for (const g of state.gems) {
    if (g.taken) continue;
    const gx = (g.cx + 0.5) * cell;
    const gy = (g.cy + 0.5) * cell + Math.sin(now * 0.004 + g.phase) * cell * 0.06;
    const r = cell * 0.21;
    ctx.save();
    ctx.translate(gx, gy);
    ctx.shadowColor = "#ffd166";
    ctx.shadowBlur = 12;
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.72, 0);
    ctx.lineTo(0, r);
    ctx.lineTo(-r * 0.72, 0);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.34, -r * 0.1);
    ctx.lineTo(0, r * 0.24);
    ctx.lineTo(-r * 0.34, -r * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Walls: neon strokes with rounded caps, drawn once per shared edge.
  ctx.strokeStyle = "#4f6bff";
  ctx.lineWidth = Math.max(2.5, cell * 0.13);
  ctx.lineCap = "round";
  ctx.shadowColor = "rgba(79, 107, 255, 0.65)";
  ctx.shadowBlur = 7;
  ctx.beginPath();
  for (let y = 0; y < state.rows; y++) {
    for (let x = 0; x < state.cols; x++) {
      const c = state.cells[y][x];
      const x0 = x * cell;
      const y0 = y * cell;
      if (c.walls[0]) { ctx.moveTo(x0, y0); ctx.lineTo(x0 + cell, y0); }
      if (c.walls[3]) { ctx.moveTo(x0, y0); ctx.lineTo(x0, y0 + cell); }
      if (y === state.rows - 1 && c.walls[2]) { ctx.moveTo(x0, y0 + cell); ctx.lineTo(x0 + cell, y0 + cell); }
      if (x === state.cols - 1 && c.walls[1]) { ctx.moveTo(x0 + cell, y0); ctx.lineTo(x0 + cell, y0 + cell); }
    }
  }
  ctx.stroke();
  ctx.shadowBlur = 0;
  // Player trail.
  for (const t of state.trail) {
    ctx.fillStyle = "rgba(125, 249, 255," + (t.life * 0.55).toFixed(3) + ")";
    ctx.beginPath();
    ctx.arc(t.x * cell, t.y * cell, cell * 0.16 * (t.life / 0.35), 0, Math.PI * 2);
    ctx.fill();
  }
  // Wardens: spiky sentinels with angry eyes.
  for (const w of state.wardens) {
    const wx = w.px * cell;
    const wy = w.py * cell;
    const r = cell * 0.3;
    ctx.save();
    ctx.translate(wx, wy);
    ctx.rotate(now * 0.0016);
    ctx.fillStyle = w.stun > 0 ? "#5b4a6e" : "#ff5470";
    ctx.shadowColor = "rgba(255, 84, 112, 0.7)";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      const rad = i % 2 === 0 ? r : r * 0.68;
      const px = Math.cos(ang) * rad;
      const py = Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(wx - r * 0.32, wy - r * 0.1, r * 0.2, 0, Math.PI * 2);
    ctx.arc(wx + r * 0.32, wy - r * 0.1, r * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1a0b12";
    const lookX = Math.sign(state.player.px - w.px) * r * 0.08;
    const lookY = Math.sign(state.player.py - w.py) * r * 0.08;
    ctx.beginPath();
    ctx.arc(wx - r * 0.32 + lookX, wy - r * 0.1 + lookY, r * 0.1, 0, Math.PI * 2);
    ctx.arc(wx + r * 0.32 + lookX, wy - r * 0.1 + lookY, r * 0.1, 0, Math.PI * 2);
    ctx.fill();
  }
  // Player: a glowing orb with a face that looks where it travels.
  const p = state.player;
  const px = p.px * cell;
  const py = p.py * cell;
  const pr = cell * 0.3;
  const grad = ctx.createRadialGradient(px - pr * 0.3, py - pr * 0.3, pr * 0.2, px, py, pr);
  grad.addColorStop(0, "#eaffff");
  grad.addColorStop(0.55, "#7df9ff");
  grad.addColorStop(1, "#0891b2");
  ctx.save();
  ctx.shadowColor = "rgba(125, 249, 255, 0.9)";
  ctx.shadowBlur = 18;
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(px, py, pr, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  const face = p.dir ? VECTORS[p.dir] : { dx: 0, dy: 0 };
  ctx.fillStyle = "#083344";
  ctx.beginPath();
  ctx.arc(px - pr * 0.32 + face.dx * pr * 0.22, py - pr * 0.12 + face.dy * pr * 0.22, pr * 0.13, 0, Math.PI * 2);
  ctx.arc(px + pr * 0.32 + face.dx * pr * 0.22, py - pr * 0.12 + face.dy * pr * 0.22, pr * 0.13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#083344";
  ctx.lineWidth = Math.max(1.6, pr * 0.09);
  ctx.beginPath();
  ctx.arc(px + face.dx * pr * 0.22, py + pr * 0.12 + face.dy * pr * 0.22, pr * 0.34, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Particles.
  for (const pt of state.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x * cell, pt.y * cell, pt.size * cell, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  // Lantern fog: darkness with a soft hole around the player.
  if (state.fog && (state.mode === "playing" || state.mode === "paused")) {
    const radius = cell * 3.1;
    const fogGrad = ctx.createRadialGradient(px, py, radius * 0.35, px, py, radius);
    fogGrad.addColorStop(0, "rgba(3,5,16,0)");
    fogGrad.addColorStop(1, "rgba(3,5,16,0.94)");
    ctx.fillStyle = fogGrad;
    ctx.fillRect(0, 0, W, W);
  }
  if (state.flash > 0) {
    ctx.fillStyle = "rgba(255, 60, 90," + (state.flash * 0.5).toFixed(3) + ")";
    ctx.fillRect(0, 0, W, W);
  }
  if (state.minimap) drawMinimap(W);
}

function drawMinimap(W) {
  const size = Math.min(150, W * 0.24);
  const cell = size / state.cols;
  const ox = W - size - 10;
  const oy = 10;
  ctx.save();
  ctx.fillStyle = "rgba(8, 12, 32, 0.88)";
  ctx.strokeStyle = "#46579f";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(ox - 5, oy - 5, size + 10, size + 10, 8);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "rgba(120, 145, 255, 0.8)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let y = 0; y < state.rows; y++) {
    for (let x = 0; x < state.cols; x++) {
      const c = state.cells[y][x];
      if (c.walls[0]) { ctx.moveTo(ox + x * cell, oy + y * cell); ctx.lineTo(ox + (x + 1) * cell, oy + y * cell); }
      if (c.walls[3]) { ctx.moveTo(ox + x * cell, oy + y * cell); ctx.lineTo(ox + x * cell, oy + (y + 1) * cell); }
    }
  }
  ctx.stroke();
  ctx.fillStyle = "#ffd166";
  for (const g of state.gems) {
    if (!g.taken) ctx.fillRect(ox + (g.cx + 0.3) * cell, oy + (g.cy + 0.3) * cell, cell * 0.4, cell * 0.4);
  }
  ctx.fillStyle = "#ff5470";
  for (const w of state.wardens) {
    ctx.beginPath();
    ctx.arc(ox + w.px * cell, oy + w.py * cell, Math.max(2, cell * 0.32), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#7df9ff";
  ctx.beginPath();
  ctx.arc(ox + state.player.px * cell, oy + state.player.py * cell, Math.max(2.4, cell * 0.38), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ---------- HUD and overlay ----------
const el = function (id) { return document.getElementById(id); };
function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return m + ":" + (s < 10 ? "0" : "") + s;
}
function updateHud() {
  el("hudLevel").textContent = state.level;
  el("hudScore").textContent = state.score;
  el("hudGems").textContent = state.gemsTaken + "/" + state.gems.length;
  el("hudLives").textContent = Math.max(0, state.lives);
  el("hudBest").textContent = Math.max(state.best, state.score);
}
let overlayAction = null;
function showOverlay(title, text, buttonLabel, action) {
  el("ovTitle").textContent = title;
  el("ovText").textContent = text;
  el("ovButton").textContent = buttonLabel;
  overlayAction = action;
  el("overlay").style.display = "flex";
}
function hideOverlay() {
  el("overlay").style.display = "none";
  overlayAction = null;
}
el("ovButton").addEventListener("click", function () {
  if (overlayAction) overlayAction();
});

// ---------- input ----------
const KEYMAP = {
  ArrowUp: "up", KeyW: "up", ArrowRight: "right", KeyD: "right",
  ArrowDown: "down", KeyS: "down", ArrowLeft: "left", KeyA: "left"
};
function pressDirection(dir) {
  if (state.mode === "menu" || state.mode === "gameover") return;
  if (state.mode === "paused") togglePause();
  if (state.mode !== "playing") return;
  state.player.want = dir;
  // Allow instant reversal mid-corridor.
  const opposite = { up: "down", down: "up", left: "right", right: "left" };
  if (state.player.dir === opposite[dir]) {
    const v = VECTORS[state.player.dir];
    state.player.cx -= v.dx;
    state.player.cy -= v.dy;
    state.player.dir = dir;
  }
}
document.addEventListener("keydown", function (event) {
  const dir = KEYMAP[event.code];
  if (dir) {
    event.preventDefault();
    pressDirection(dir);
  } else if (event.code === "Space" || event.code === "KeyP") {
    event.preventDefault();
    if (state.mode === "playing" || state.mode === "paused") togglePause();
  } else if (event.code === "Enter" && overlayAction) {
    overlayAction();
  }
});
let touchStart = null;
canvas.addEventListener("touchstart", function (event) {
  const t = event.changedTouches[0];
  touchStart = { x: t.clientX, y: t.clientY };
}, { passive: true });
canvas.addEventListener("touchmove", function (event) {
  if (!touchStart) return;
  const t = event.changedTouches[0];
  const dx = t.clientX - touchStart.x;
  const dy = t.clientY - touchStart.y;
  if (Math.hypot(dx, dy) > 24) {
    pressDirection(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
    touchStart = { x: t.clientX, y: t.clientY };
  }
  event.preventDefault();
}, { passive: false });
document.querySelectorAll("#dpad button").forEach(function (btn) {
  btn.addEventListener("pointerdown", function (event) {
    event.preventDefault();
    pressDirection(btn.getAttribute("data-dir"));
  });
});

// ---------- buttons ----------
function togglePause() {
  if (state.mode === "playing") {
    state.mode = "paused";
    el("btnPause").textContent = "Resume";
    showOverlay("Paused", "Take a breath. The wardens wait for no one — well, except now.", "Resume", togglePause);
  } else if (state.mode === "paused") {
    state.mode = "playing";
    el("btnPause").textContent = "Pause";
    hideOverlay();
  }
}
el("btnPause").addEventListener("click", togglePause);
el("btnNew").addEventListener("click", newRun);
el("difficulty").addEventListener("change", function (event) {
  state.difficulty = event.target.value;
  newRun();
});
el("btnFog").addEventListener("click", function () {
  state.fog = !state.fog;
  el("btnFog").classList.toggle("on", state.fog);
});
el("btnMap").addEventListener("click", function () {
  state.minimap = !state.minimap;
  el("btnMap").classList.toggle("on", state.minimap);
});
el("btnSound").addEventListener("click", function () {
  state.sound = !state.sound;
  el("btnSound").classList.toggle("on", state.sound);
  if (state.sound) beep(660, 0.1, "triangle", 0.08);
});
el("btnHint").addEventListener("click", function () {
  if (state.mode !== "playing") return;
  if (state.score < 25) {
    beep(220, 0.15, "square", 0.06);
    return;
  }
  state.score -= 25;
  const target = state.gemsTaken === state.gems.length
    ? state.portal
    : state.gems.find(function (g) { return !g.taken; });
  state.hintPath = findPath(state.cells, state.cols, state.rows,
    state.player.cx, state.player.cy, target.cx, target.cy);
  state.hintUntil = performance.now() + 2600;
  beep(1175, 0.12, "sine", 0.07);
  updateHud();
});

// ---------- main loop ----------
let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.mode === "playing") {
    state.elapsed += dt;
    el("hudTime").textContent = formatTime(state.elapsed);
    updatePlayer(dt);
    if (state.mode === "playing") updateWardens(dt);
  }
  for (const t of state.trail) t.life -= dt;
  state.trail = state.trail.filter(function (t) { return t.life > 0; });
  for (const pt of state.particles) {
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vx *= 0.92;
    pt.vy *= 0.92;
    pt.life -= dt;
  }
  state.particles = state.particles.filter(function (pt) { return pt.life > 0; });
  if (state.shake > 0) state.shake -= dt;
  if (state.flash > 0) state.flash -= dt;
  draw(now);
  requestAnimationFrame(frame);
}

// Boot into an attract-mode maze behind the start overlay.
setupLevel();
updateHud();
showOverlay(
  "Lumen Labyrinth",
  "Collect every gem to unlock the portal, then escape. Wardens hunt you by the shortest path — " +
    "use the loops in the maze to shake them off. Pick a difficulty below, then dive in.",
  "Start level 1",
  newRun
);
requestAnimationFrame(frame);
</script>
</body>
</html>
`;

// ---------- write the game out, deterministically ----------
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "out";
mkdirSync(outDir, { recursive: true });
// Clear previous contents (never the directory itself: the grader owns it).
for (const name of readdirSync(outDir)) {
  rmSync(join(outDir, name), { recursive: true, force: true });
}
writeFileSync(join(outDir, "index.html"), page, "utf8");
console.log("Lumen Labyrinth written to " + join(outDir, "index.html") +
  " (" + Buffer.byteLength(page, "utf8") + " bytes)");
