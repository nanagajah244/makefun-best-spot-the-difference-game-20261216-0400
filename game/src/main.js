// CHRONO VAULT — REWIND 72 GEAR LIES ACROSS 6 CLOCK ROOMS
// Game state, input, HUD, loupe, hints and screens. Rendering of the twin
// clock portraits lives in render.js; room/lie data in scenes.js.
import { ROOMS, roomLies, PANEL_W, PANEL_H, ROOM_SECONDS, HINTS_PER_ROOM, TOTAL_LIES } from "./scenes.js";
import { drawPanel } from "./render.js";
import * as sfx from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const W = 1280, H = 720;
const PANEL = { y: 106, w: 600, h: 492, leftX: 24, rightX: 656 };
const DEMO = new URLSearchParams(location.search).get("shot");

const offLeft = document.createElement("canvas");
const offRight = document.createElement("canvas");
offLeft.width = offRight.width = PANEL_W;
offLeft.height = offRight.height = PANEL_H;

const state = {
  mode: "howto",            // howto | play | map | victory | pause | clear | timeout
  room: 0,
  lies: roomLies(0),
  foundByRoom: ROOMS.map(() => new Set()),
  grades: ROOMS.map(() => null),
  score: 0, combo: 0, bestStreak: 0,
  clicks: 0, hits: 0, hintsUsed: 0, hintsLeft: HINTS_PER_ROOM,
  secondsLeft: ROOM_SECONDS, elapsed: 0, roomElapsed: 0,
  reticle: { panel: 0, x: 500, y: 410 },
  pointer: null, loupe: false,
  hintPulse: null, flash: 0, message: "", messageUntil: 0,
  frozenT: DEMO ? 1.35 : null,
};

const found = () => state.foundByRoom[state.room];
const remaining = () => state.lies.length - found().size;
const totalFound = () => state.foundByRoom.reduce((n, s) => n + s.size, 0);
const accuracy = () => (state.clicks === 0 ? 100 : Math.round((state.hits / state.clicks) * 100));

function say(text, seconds = 2.6) {
  state.message = text;
  state.messageUntil = performance.now() / 1000 + seconds;
}

function startRoom(roomId, keepScore = true) {
  state.room = roomId;
  state.lies = roomLies(roomId);
  state.secondsLeft = ROOM_SECONDS;
  state.roomElapsed = 0;
  state.hintsLeft = HINTS_PER_ROOM;
  state.combo = 0;
  state.hintPulse = null;
  if (!keepScore) { state.score = 0; state.clicks = 0; state.hits = 0; state.hintsUsed = 0; }
  state.mode = "play";
  say(ROOMS[roomId].name + " — 12 gear lies hide in the right portrait", 3.4);
}

function gradeFor(acc, secondsLeft, hints) {
  const points = acc + Math.min(20, secondsLeft / 6) - hints * 4;
  if (points >= 112) return "S";
  if (points >= 96) return "A";
  if (points >= 80) return "B";
  return "C";
}

function markAt(panel, nx, ny) {
  if (state.mode !== "play") return;
  state.clicks++;
  const lie = state.lies.find((l) => !found().has(l.id) &&
    Math.hypot(l.x - nx, l.y - ny) <= l.r);
  if (lie) {
    found().add(lie.id);
    state.hits++;
    state.combo++;
    state.bestStreak = Math.max(state.bestStreak, state.combo);
    const gained = 100 + (state.combo - 1) * 25;
    state.score += gained;
    sfx.playFind(state.combo);
    say("REWOUND: " + lie.label + "  +" + gained + (state.combo > 1 ? "  combo x" + state.combo : ""));
    if (remaining() === 0) finishRoom();
  } else {
    state.combo = 0;
    state.score = Math.max(0, state.score - 30);
    state.secondsLeft = Math.max(0, state.secondsLeft - 5);
    state.flash = 1;
    sfx.playStrike();
    say("STRIKE — that detail tells the truth. -5s mainspring", 2.2);
  }
}

function finishRoom() {
  const bonus = Math.round(state.secondsLeft) * 2;
  state.score += bonus;
  const grade = gradeFor(accuracy(), state.secondsLeft, HINTS_PER_ROOM - state.hintsLeft);
  state.grades[state.room] = grade;
  if (totalFound() >= TOTAL_LIES || state.room === ROOMS.length - 1) {
    state.mode = "victory";
    sfx.playVictory();
  } else {
    state.mode = "clear";
    sfx.playRoomClear();
  }
  say("ROOM REWOUND · grade " + grade + " · time bonus +" + bonus, 4);
}

function useHint() {
  if (state.mode !== "play" || state.hintsLeft <= 0) {
    if (state.hintsLeft <= 0) say("No hints left in this room — trust the loupe (L)");
    return;
  }
  const open = state.lies.filter((l) => !found().has(l.id));
  if (!open.length) return;
  const lie = open[(state.hintsUsed * 5 + state.room) % open.length];
  state.hintsLeft--;
  state.hintsUsed++;
  state.score = Math.max(0, state.score - 75);
  state.hintPulse = { x: lie.x, y: lie.y, started: performance.now() / 1000 };
  sfx.playHint();
  say("Hint: a lie pulses in that region (-75)");
}

// ---------- coordinate helpers ----------
function panelOrigin(panel) {
  return { x: panel === 0 ? PANEL.leftX : PANEL.rightX, y: PANEL.y };
}
function toScreen(panel, nx, ny) {
  const o = panelOrigin(panel);
  return { x: o.x + (nx / PANEL_W) * PANEL.w, y: o.y + (ny / PANEL_H) * PANEL.h };
}
function fromScreen(sx, sy) {
  for (const panel of [0, 1]) {
    const o = panelOrigin(panel);
    if (sx >= o.x && sx <= o.x + PANEL.w && sy >= o.y && sy <= o.y + PANEL.h) {
      return { panel, x: ((sx - o.x) / PANEL.w) * PANEL_W, y: ((sy - o.y) / PANEL.h) * PANEL_H };
    }
  }
  return null;
}

// ---------- drawing ----------
function text(str, x, y, size, colour, align = "left", weight = "bold") {
  ctx.font = weight + " " + size + "px Georgia, 'Times New Roman', serif";
  ctx.textAlign = align; ctx.textBaseline = "middle"; ctx.fillStyle = colour;
  ctx.fillText(str, x, y);
}
function panelBox(x, y, w, h, fill, stroke) {
  ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 3; ctx.strokeRect(x, y, w, h); }
}

function drawHud(room) {
  panelBox(0, 0, W, 96, "#140d22", null);
  text("CHRONO VAULT", 24, 30, 34, "#ffcf6b");
  text(room.name, 24, 68, 19, "#cbb98a");
  // giant remaining counter, centre stage
  panelBox(452, 8, 376, 80, "#2b1d3a", "#c9973f");
  text(remaining() + " LEFT", 640, 42, 52, "#ffffff", "center");
  text("of 12 lies in this room · " + totalFound() + "/" + TOTAL_LIES + " vault", 640, 76, 16, "#ffcf6b", "center");
  text("SCORE " + state.score, 1256, 26, 24, "#ffffff", "right");
  text("streak x" + state.combo + " · best " + state.bestStreak + " · acc " + accuracy() + "%", 1256, 54, 17, "#cbb98a", "right");
  text("hints " + "●".repeat(state.hintsLeft) + "○".repeat(HINTS_PER_ROOM - state.hintsLeft) +
       (sfx.isMuted() ? " · muted" : ""), 1256, 78, 17, "#8fd0ff", "right");
  // mainspring timer bar
  const frac = Math.max(0, state.secondsLeft / ROOM_SECONDS);
  panelBox(24, 96, W - 48, 8, "#241637", null);
  panelBox(24, 96, (W - 48) * frac, 8, frac < 0.18 ? "#ff5470" : "#e0aa4e", null);
  const mm = Math.floor(state.secondsLeft / 60), ss = Math.floor(state.secondsLeft % 60);
  text("mainspring " + mm + ":" + String(ss).padStart(2, "0"), 24, 88, 15, "#ffcf6b");
}

function drawMarkers(room) {
  for (const lie of state.lies) {
    if (!found().has(lie.id)) continue;
    for (const panel of [0, 1]) {
      const p = toScreen(panel, lie.x, lie.y);
      const r = (lie.r / PANEL_W) * PANEL.w * 0.72;
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.lineWidth = 5; ctx.strokeStyle = "#3dff8e"; ctx.stroke();
      ctx.beginPath(); ctx.arc(p.x, p.y, r + 6, 0, Math.PI * 2);
      ctx.lineWidth = 2; ctx.strokeStyle = "rgba(61,255,142,0.45)"; ctx.stroke();
      const bx = p.x + r * 0.72, by = p.y - r * 0.72;
      ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2);
      ctx.fillStyle = "#0c3d22"; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = "#3dff8e"; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx - 6, by); ctx.lineTo(bx - 1.5, by + 5); ctx.lineTo(bx + 7, by - 5);
      ctx.lineWidth = 3.5; ctx.strokeStyle = "#3dff8e"; ctx.stroke();
    }
  }
}

function drawReticle() {
  const p = toScreen(state.reticle.panel, state.reticle.x, state.reticle.y);
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(p.x, p.y, 20, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "#ff5470";
  for (const [dx, dy] of [[-30, 0], [30, 0], [0, -30], [0, 30]]) {
    ctx.beginPath();
    ctx.moveTo(p.x + dx * 0.62, p.y + dy * 0.62);
    ctx.lineTo(p.x + dx, p.y + dy);
    ctx.stroke();
  }
  text(state.reticle.panel === 0 ? "HONEST" : "TAMPERED", p.x, p.y - 42, 14, "#ffffff", "center");
}

function drawLoupe(room) {
  const focus = state.pointer && fromScreen(state.pointer.x, state.pointer.y)
    ? fromScreen(state.pointer.x, state.pointer.y)
    : state.reticle;
  const R = 108, zoom = 2.1;
  for (const panel of [0, 1]) {
    const c = toScreen(panel, focus.x, focus.y);
    const src = panel === 0 ? offLeft : offRight;
    ctx.save();
    ctx.beginPath(); ctx.arc(c.x, c.y, R, 0, Math.PI * 2); ctx.clip();
    const sw = (PANEL_W / PANEL.w) * (R * 2) / zoom;
    const sh = (PANEL_H / PANEL.h) * (R * 2) / zoom;
    ctx.drawImage(src, focus.x - sw / 2, focus.y - sh / 2, sw, sh,
                  c.x - R, c.y - R, R * 2, R * 2);
    ctx.restore();
    ctx.beginPath(); ctx.arc(c.x, c.y, R, 0, Math.PI * 2);
    ctx.lineWidth = 7; ctx.strokeStyle = room.trim; ctx.stroke();
    ctx.beginPath(); ctx.arc(c.x, c.y, R + 6, 0, Math.PI * 2);
    ctx.lineWidth = 2; ctx.strokeStyle = "rgba(255,255,255,0.6)"; ctx.stroke();
    text(panel === 0 ? "HONEST ×2" : "TAMPERED ×2", c.x, c.y + R + 20, 15, "#ffffff", "center");
  }
}

function drawHintPulse(now) {
  if (!state.hintPulse) return;
  const age = now - state.hintPulse.started;
  if (age > 3.2 && !DEMO) { state.hintPulse = null; return; }
  const phase = DEMO ? 0.45 : (age % 1.1) / 1.1;
  for (const panel of [0, 1]) {
    const p = toScreen(panel, state.hintPulse.x, state.hintPulse.y);
    const r = 96 - phase * 52;
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.lineWidth = 6; ctx.strokeStyle = "rgba(255,207,107," + (1 - phase * 0.55) + ")";
    ctx.setLineDash([14, 10]); ctx.stroke(); ctx.setLineDash([]);
  }
}

function drawBottomBar(now) {
  panelBox(0, 606, W, H - 606, "#140d22", null);
  const msg = now < state.messageUntil || DEMO ? state.message : "";
  text(msg || "Click either portrait where it lies.", 24, 632, 21, "#ffffff");
  text("Mouse click mark · Arrows/WASD reticle · Tab/Q/E switch portrait · Enter mark · H hint · L loupe · 1-6 rooms · V vault map · P pause · R restart · M mute",
       24, 668, 16.5, "#cbb98a");
  text("Wrong click: strike, -5s, combo lost. Find all 12 before the mainspring runs down.",
       24, 694, 16.5, "#8a7a55");
}

function overlay(title, lines, footer) {
  ctx.fillStyle = "rgba(8,5,16,0.78)"; ctx.fillRect(0, 0, W, H);
  panelBox(240, 110, 800, 500, "#1d1332", "#c9973f");
  text(title, 640, 176, 44, "#ffcf6b", "center");
  lines.forEach((lineStr, i) => text(lineStr, 640, 248 + i * 40, 22, "#f6e7c8", "center", "normal"));
  text(footer, 640, 560, 20, "#8fd0ff", "center");
}

function drawMap() {
  ctx.fillStyle = "#100a1e"; ctx.fillRect(0, 0, W, H);
  text("THE VAULT MAP", 640, 64, 46, "#ffcf6b", "center");
  text("Six clock rooms · twelve gear lies each · " + totalFound() + "/" + TOTAL_LIES + " rewound",
       640, 108, 21, "#cbb98a", "center");
  ROOMS.forEach((room, i) => {
    const x = 64 + (i % 3) * 400, y = 148 + Math.floor(i / 3) * 238;
    panelBox(x, y, 368, 206, room.wall, room.trim);
    const mini = document.createElement("canvas");
    mini.width = PANEL_W; mini.height = PANEL_H;
    drawPanel(mini.getContext("2d"), room, roomLies(i), true, 1.35);
    ctx.drawImage(mini, x + 14, y + 14, 218, 178);
    text("ROOM " + ["I", "II", "III", "IV", "V", "VI"][i], x + 252, y + 40, 24, "#ffffff");
    const shortNames = ["BRASS OBSERVATORY", "VERDIGRIS TOWER", "ROSEWOOD MANTEL",
      "IRON FOUNDRY", "PORCELAIN SALON", "MIDNIGHT ASTRONOMY"];
    text(shortNames[i], x + 252, y + 74, 11.5, room.accent);
    const n = state.foundByRoom[i].size;
    text(n + "/12 found", x + 252, y + 112, 19, "#ffffff");
    const grade = state.grades[i];
    text(grade ? "grade " + grade + "  " + "★".repeat(grade === "S" ? 3 : grade === "A" ? 3 : grade === "B" ? 2 : 1)
               : "not rewound yet", x + 252, y + 146, 15.5, "#ffcf6b");
    text("press " + (i + 1), x + 252, y + 178, 15, "#cbb98a");
  });
  text("Click a room or press 1-6 · V or Esc returns to the hunt", 640, 682, 19, "#8fd0ff", "center");
}

function drawVictory(room, t) {
  drawPlay(room, t);
  const acc = accuracy();
  const finalGrade = gradeFor(acc, state.secondsLeft, state.hintsUsed);
  overlay("VAULT REWOUND — GRADE " + finalGrade, [
    "All 72 gear lies found across the 6 clock rooms.",
    "Score " + state.score + " · accuracy " + acc + "% · best streak x" + state.bestStreak,
    "Hints used " + state.hintsUsed + " · total found " + totalFound() + "/" + TOTAL_LIES,
    "Room grades: " + ROOMS.map((r, i) => ["I","II","III","IV","V","VI"][i] + " " + (state.grades[i] || "–")).join("   "),
    "The clockmaker can sleep. Every portrait tells the truth again.",
  ], "Press Enter to replay the vault · V for the vault map");
}

function drawPlay(room, t) {
  drawPanel(offLeft.getContext("2d"), room, state.lies, false, t);
  drawPanel(offRight.getContext("2d"), room, state.lies, true, t);
  ctx.fillStyle = "#0b0714"; ctx.fillRect(0, 0, W, H);
  drawHud(room);
  ctx.drawImage(offLeft, PANEL.leftX, PANEL.y, PANEL.w, PANEL.h);
  ctx.drawImage(offRight, PANEL.rightX, PANEL.y, PANEL.w, PANEL.h);
  drawMarkers(room);
  const now = performance.now() / 1000;
  drawHintPulse(now);
  if (state.loupe) drawLoupe(room);
  drawReticle();
  drawBottomBar(now);
  if (state.flash > 0) {
    ctx.strokeStyle = "rgba(255,84,112," + state.flash * 0.9 + ")";
    ctx.lineWidth = 18; ctx.strokeRect(9, 9, W - 18, H - 18);
  }
}

function draw(t) {
  ctx.setTransform(0.8, 0, 0, 0.8, 0, 0); // logical 1280x720 onto 1024x576 canvas
  const room = ROOMS[state.room];
  if (state.mode === "map") { drawMap(); return; }
  if (state.mode === "victory") { drawVictory(room, t); return; }
  drawPlay(room, t);
  if (state.mode === "howto") {
    overlay("CHRONO VAULT", [
      "Each room holds two clock portraits. The right one lies — 12 times.",
      "Click either portrait on a difference: repainted gears, swapped",
      "numerals, a cracked bell, a flipped key, a shifted moon…",
      "Combo chimes climb as your streak grows. Wrong clicks strike:",
      "-5 seconds of mainspring and the combo dies.",
      "H = hint pulse · L = synced loupe · arrows + Enter play by keyboard.",
    ], "Click or press Enter — the hunt starts now");
  } else if (state.mode === "pause") {
    overlay("PAUSED", ["The mainspring holds its breath.",
      remaining() + " lies remain in " + room.name + "."], "P or Enter to resume · R restart room");
  } else if (state.mode === "clear") {
    overlay("ROOM REWOUND", [
      room.name + " tells the truth again.",
      "Grade " + state.grades[state.room] + " · score " + state.score + " · " + totalFound() + "/" + TOTAL_LIES + " vault",
    ], "Enter — next room · V — vault map");
  } else if (state.mode === "timeout") {
    overlay("MAINSPRING SPENT", [
      "The room winds down with " + remaining() + " lies still hiding.",
      "No dead end: rewind the spring and hunt again.",
    ], "Enter or R — retry this room · V — vault map");
  }
}

// ---------- input ----------
function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}
canvas.addEventListener("pointermove", (event) => { state.pointer = canvasPoint(event); });
canvas.addEventListener("pointerdown", (event) => {
  canvas.focus();
  const p = canvasPoint(event);
  if (state.mode === "howto") { state.mode = "play"; return; }
  if (state.mode === "map") {
    ROOMS.forEach((room, i) => {
      const x = 64 + (i % 3) * 400, y = 148 + Math.floor(i / 3) * 238;
      if (p.x >= x && p.x <= x + 368 && p.y >= y && p.y <= y + 206) startRoom(i);
    });
    return;
  }
  if (state.mode === "clear") { startRoom(Math.min(5, state.room + 1)); return; }
  if (state.mode === "timeout") { state.foundByRoom[state.room].clear(); startRoom(state.room); return; }
  if (state.mode === "victory") { resetVault(); return; }
  if (state.mode === "pause") { state.mode = "play"; return; }
  const hit = fromScreen(p.x, p.y);
  if (hit) {
    state.reticle = { panel: hit.panel, x: hit.x, y: hit.y };
    markAt(hit.panel, hit.x, hit.y);
  }
});

function resetVault() {
  state.foundByRoom = ROOMS.map(() => new Set());
  state.grades = ROOMS.map(() => null);
  state.bestStreak = 0;
  startRoom(0, false);
}

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  const step = event.shiftKey ? 14 : 42;
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " ", "tab"].includes(key)) event.preventDefault();
  if (state.mode === "howto" && (key === "enter" || key === " ")) { state.mode = "play"; return; }
  if (key >= "1" && key <= "6") { startRoom(Number(key) - 1); return; }
  if (key === "v") { state.mode = state.mode === "map" ? "play" : "map"; return; }
  if (key === "escape" && state.mode === "map") { state.mode = "play"; return; }
  if (key === "m") { sfx.setMuted(!sfx.isMuted()); say(sfx.isMuted() ? "Muted" : "Chimes on"); return; }
  if (key === "p") {
    if (state.mode === "play") state.mode = "pause";
    else if (state.mode === "pause") state.mode = "play";
    return;
  }
  if (key === "r" && state.mode !== "map") {
    state.foundByRoom[state.room].clear();
    startRoom(state.room);
    return;
  }
  if ((key === "enter" || key === " ") && state.mode === "clear") { startRoom(Math.min(5, state.room + 1)); return; }
  if ((key === "enter" || key === " ") && state.mode === "timeout") {
    state.foundByRoom[state.room].clear(); startRoom(state.room); return;
  }
  if ((key === "enter" || key === " ") && state.mode === "victory") { resetVault(); return; }
  if ((key === "enter" || key === " ") && state.mode === "pause") { state.mode = "play"; return; }
  if (state.mode !== "play") return;
  if (key === "arrowleft" || key === "a") state.reticle.x = Math.max(20, state.reticle.x - step);
  else if (key === "arrowright" || key === "d") state.reticle.x = Math.min(PANEL_W - 20, state.reticle.x + step);
  else if (key === "arrowup" || key === "w") state.reticle.y = Math.max(20, state.reticle.y - step);
  else if (key === "arrowdown" || key === "s") state.reticle.y = Math.min(PANEL_H - 20, state.reticle.y + step);
  else if (key === "tab" || key === "q" || key === "e") state.reticle.panel = 1 - state.reticle.panel;
  else if (key === "enter" || key === " ") markAt(state.reticle.panel, state.reticle.x, state.reticle.y);
  else if (key === "h") useHint();
  else if (key === "l") { state.loupe = !state.loupe; say(state.loupe ? "Loupe on — both portraits magnify in sync" : "Loupe off"); }
});

// ---------- deterministic demo states for screenshots ----------
function applyDemo() {
  if (!DEMO) return;
  document.body.classList.add("shot");
  state.mode = "play";
  if (DEMO === "cover") {
    startRoom(0);
    [2, 4, 6, 9, 0].forEach((id) => state.foundByRoom[0].add(id));
    state.score = 740; state.combo = 3; state.bestStreak = 5;
    state.clicks = 7; state.hits = 5; state.secondsLeft = 142;
    state.reticle = { panel: 1, x: 848, y: 664 };
    say("REWOUND: moon shifted  +150  combo x3", 99);
  } else if (DEMO === "loupe") {
    startRoom(3);
    [1, 4, 7].forEach((id) => state.foundByRoom[3].add(id));
    state.score = 520; state.combo = 2; state.bestStreak = 4;
    state.clicks = 5; state.hits = 3; state.secondsLeft = 118;
    state.loupe = true;
    state.reticle = { panel: 1, x: 322, y: 286 };
    state.pointer = null;
    const lie = state.lies.find((l) => l.kind === "calendar");
    state.hintPulse = { x: lie.x, y: lie.y, started: performance.now() / 1000 };
    state.hintsLeft = 2; state.hintsUsed = 1;
    say("Hint: a lie pulses in that region (-75) · loupe synced x2", 99);
  } else if (DEMO === "map") {
    [12, 12, 9, 12, 5, 0].forEach((n, i) => {
      for (let k = 0; k < n; k++) state.foundByRoom[i].add(k);
    });
    state.grades = ["S", "A", null, "A", null, null];
    state.mode = "map";
  } else if (DEMO === "victory") {
    ROOMS.forEach((room, i) => {
      for (let k = 0; k < 12; k++) state.foundByRoom[i].add(k);
    });
    state.grades = ["S", "A", "A", "S", "B", "A"];
    state.room = 5; state.lies = roomLies(5);
    state.score = 9840; state.clicks = 81; state.hits = 72;
    state.bestStreak = 14; state.hintsUsed = 3; state.secondsLeft = 150;
    state.mode = "victory";
    say("VAULT REWOUND — every portrait tells the truth again", 99);
  }
}
applyDemo();

// ---------- main loop ----------
let last = performance.now();
function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - last) / 1000);
  last = nowMs;
  if (!DEMO && state.mode === "play") {
    state.elapsed += dt;
    state.roomElapsed += dt;
    state.secondsLeft -= dt;
    if (state.secondsLeft <= 10.05 && state.secondsLeft > 0 &&
        Math.floor(state.secondsLeft) !== Math.floor(state.secondsLeft + dt)) sfx.playTick();
    if (state.secondsLeft <= 0) { state.secondsLeft = 0; state.mode = "timeout"; sfx.playStrike(); }
  }
  if (state.flash > 0) state.flash = Math.max(0, state.flash - dt * 2.4);
  const t = state.frozenT !== null ? state.frozenT : nowMs / 1000;
  draw(t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
canvas.focus();
