// CHRONO VAULT — panel renderer. Draws one clock-room portrait into a
// 1000x820 space. `tampered` applies the twelve gear lies; everything else
// is identical, so the two panels differ only where a lie lives.
import { PANEL_W, PANEL_H, ROMAN, ARABIC } from "./scenes.js";

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function ring(ctx, x, y, r, width, colour) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.lineWidth = width; ctx.strokeStyle = colour; ctx.stroke();
}
function line(ctx, x1, y1, x2, y2, width, colour) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.lineWidth = width; ctx.strokeStyle = colour; ctx.lineCap = "round"; ctx.stroke();
}
function box(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
}

export function drawGear(ctx, x, y, r, teeth, angle, body, dark, hub) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  ctx.fillStyle = body;
  ctx.beginPath();
  const steps = teeth * 2;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const rr = i % 2 === 0 ? r : r * 0.82;
    const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = dark; ctx.lineWidth = 4; ctx.stroke();
  circle(ctx, 0, 0, r * 0.62, dark);
  circle(ctx, 0, 0, r * 0.52, body);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.4;
    circle(ctx, Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36, r * 0.11, dark);
  }
  circle(ctx, 0, 0, r * 0.16, hub);
  ring(ctx, 0, 0, r * 0.16, 3, dark);
  ctx.restore();
}

function drawWall(ctx, room) {
  box(ctx, 0, 0, PANEL_W, PANEL_H, room.wall);
  box(ctx, 0, PANEL_H - 190, PANEL_W, 190, room.wallDeep);
  ctx.save(); ctx.globalAlpha = 0.16; ctx.strokeStyle = room.trim; ctx.lineWidth = 3;
  if (room.motif === "arches") {
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.arc(100 + i * 200, 300, 92, Math.PI, 0); ctx.stroke();
      line(ctx, 8 + i * 200, 300, 8 + i * 200, 820, 3, room.trim);
      line(ctx, 192 + i * 200, 300, 192 + i * 200, 820, 3, room.trim);
    }
  } else if (room.motif === "bricks") {
    for (let row = 0; row < 12; row++) {
      line(ctx, 0, row * 72, PANEL_W, row * 72, 3, room.trim);
      for (let col = 0; col < 6; col++) {
        const x = col * 180 + (row % 2) * 90;
        line(ctx, x, row * 72, x, row * 72 + 72, 3, room.trim);
      }
    }
  } else if (room.motif === "panels") {
    for (let i = 0; i < 4; i++) ctx.strokeRect(36 + i * 242, 40, 206, 700);
  } else if (room.motif === "rivets") {
    for (let x = 60; x < PANEL_W; x += 118)
      for (let y = 56; y < PANEL_H; y += 118) circle(ctx, x, y, 7, room.trim);
  } else if (room.motif === "diamonds") {
    for (let x = -100; x < PANEL_W + 100; x += 92) {
      line(ctx, x, 0, x + 420, PANEL_H, 2, room.trim);
      line(ctx, x + 420, 0, x, PANEL_H, 2, room.trim);
    }
  } else {
    for (let i = 0; i < 90; i++) {
      const x = (i * 173) % PANEL_W, y = (i * 211) % PANEL_H;
      circle(ctx, x, y, i % 5 === 0 ? 4 : 2, room.accent);
    }
  }
  ctx.restore();
  // window light shaft behind the clock
  ctx.save(); ctx.globalAlpha = 0.13; ctx.fillStyle = room.glass;
  ctx.beginPath();
  ctx.moveTo(330, 0); ctx.lineTo(670, 0); ctx.lineTo(880, PANEL_H); ctx.lineTo(120, PANEL_H);
  ctx.closePath(); ctx.fill(); ctx.restore();
  // floor boards
  box(ctx, 0, 756, PANEL_W, 64, room.wallDeep);
  ctx.save(); ctx.globalAlpha = 0.5;
  for (let x = 0; x < PANEL_W; x += 84) line(ctx, x, 756, x - 26, 820, 3, room.trim);
  ctx.restore();
  line(ctx, 0, 756, PANEL_W, 756, 5, room.trim);
}

function drawClock(ctx, room, lies, tampered, t) {
  const cx = 500, cy = 340, R = 228;
  circle(ctx, cx + 10, cy + 14, R + 16, "rgba(0,0,0,0.35)");
  circle(ctx, cx, cy, R + 14, room.metalDark);
  circle(ctx, cx, cy, R, room.metal);
  circle(ctx, cx, cy, R - 26, room.face);
  ring(ctx, cx, cy, R - 26, 5, room.metalDark);
  ring(ctx, cx, cy, R - 58, 2, room.metalDark);
  // minute ticks
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const long = i % 5 === 0;
    line(ctx, cx + Math.cos(a) * (R - 40), cy + Math.sin(a) * (R - 40),
         cx + Math.cos(a) * (R - (long ? 62 : 52)), cy + Math.sin(a) * (R - (long ? 62 : 52)),
         long ? 6 : 3, room.ink);
  }
  const labels = room.numerals === "roman" ? ROMAN : ARABIC;
  ctx.fillStyle = room.ink; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = "bold 44px Georgia, 'Times New Roman', serif";
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    let label = labels[i];
    if (tampered && i === 0) label = room.numerals === "roman" ? "XI" : "11";
    ctx.fillText(label, cx + Math.cos(a) * (R - 92), cy + Math.sin(a) * (R - 92));
  }
  // small seconds subdial
  circle(ctx, cx, cy + 96, 44, room.face);
  ring(ctx, cx, cy + 96, 44, 4, room.metalDark);
  const sa = t * 0.9 - Math.PI / 2;
  line(ctx, cx, cy + 96, cx + Math.cos(sa) * 34, cy + 96 + Math.sin(sa) * 34, 4, room.lie);
  // hands: honest 10:09, tampered hour hand rewound toward 7
  const hourA = (tampered ? 7.15 : 10.15) / 12 * Math.PI * 2 - Math.PI / 2;
  const minA = 9 / 60 * Math.PI * 2 - Math.PI / 2;
  line(ctx, cx, cy, cx + Math.cos(hourA) * 118, cy + Math.sin(hourA) * 118, 17, room.ink);
  line(ctx, cx, cy, cx + Math.cos(minA) * 168, cy + Math.sin(minA) * 168, 11, room.ink);
  circle(ctx, cx, cy, 19, room.metal);
  ring(ctx, cx, cy, 19, 5, room.ink);
  ctx.font = "bold 25px Georgia, serif"; ctx.fillStyle = room.metalDark;
  ctx.fillText("CHRONO VAULT", cx, cy - 74);
  // case rivets around bezel
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.26;
    circle(ctx, cx + Math.cos(a) * (R + 6), cy + Math.sin(a) * (R + 6), 7, room.accent);
  }
}

function drawBell(ctx, room, x, y, cracked) {
  line(ctx, x, 0, x, y - 52, 7, room.metalDark);
  ctx.beginPath();
  ctx.moveTo(x - 58, y + 46);
  ctx.quadraticCurveTo(x - 52, y - 44, x, y - 56);
  ctx.quadraticCurveTo(x + 52, y - 44, x + 58, y + 46);
  ctx.closePath();
  ctx.fillStyle = room.metal; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = room.metalDark; ctx.stroke();
  box(ctx, x - 64, y + 40, 128, 16, room.metalDark);
  circle(ctx, x, y + 70, 14, room.metalDark);
  ctx.save(); ctx.globalAlpha = 0.55;
  line(ctx, x - 30, y - 34, x - 38, y + 30, 9, "#ffffff");
  ctx.restore();
  if (cracked) {
    ctx.beginPath();
    ctx.moveTo(x + 8, y - 48); ctx.lineTo(x - 6, y - 16); ctx.lineTo(x + 16, y + 8);
    ctx.lineTo(x + 2, y + 42);
    ctx.lineWidth = 6; ctx.strokeStyle = room.ink; ctx.stroke();
  }
}

function drawKey(ctx, room, x, y, flipped) {
  ctx.save(); ctx.translate(x, y); if (flipped) ctx.scale(-1, 1);
  ring(ctx, -34, 0, 34, 13, room.metal);
  ring(ctx, -34, 0, 34, 4, room.metalDark);
  line(ctx, 0, 0, 76, 0, 15, room.metal);
  line(ctx, 0, 0, 76, 0, 4, room.metalDark);
  box(ctx, 52, 0, 15, 34, room.metal);
  box(ctx, 52, 0, 15, 6, room.metalDark);
  box(ctx, 66, 0, 13, 24, room.metal);
  circle(ctx, 0, 0, 13, room.metalDark);
  ctx.restore();
  // keyhole plate behind
  circle(ctx, x + 96, y, 26, room.metalDark);
  circle(ctx, x + 96, y - 6, 9, room.wallDeep);
  box(ctx, x + 90, y - 2, 12, 20, room.wallDeep);
}

function drawMoonDial(ctx, room, x, y, shifted) {
  circle(ctx, x, y, 62, room.metalDark);
  circle(ctx, x, y, 54, "#141c3d");
  for (let i = 0; i < 14; i++) {
    const sx = x - 44 + ((i * 37) % 88), sy = y - 42 + ((i * 53) % 84);
    circle(ctx, sx, sy, 2.4, "#ffffff");
  }
  const mx = shifted ? x + 24 : x - 6;
  circle(ctx, mx, y - 4, 27, "#ffe98a");
  circle(ctx, mx + (shifted ? -20 : 15), y - 12, 23, "#141c3d");
  ctx.font = "bold 19px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillStyle = room.accent;
  ctx.fillText(shifted ? "WANING" : "WAXING", x, y + 82);
}

function drawGauge(ctx, room, x, y, bent) {
  circle(ctx, x, y, 66, room.metalDark);
  circle(ctx, x, y, 57, room.face);
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
    line(ctx, x + Math.cos(a) * 42, y + Math.sin(a) * 42,
         x + Math.cos(a) * 52, y + Math.sin(a) * 52, 4, i > 7 ? room.lie : room.ink);
  }
  const na = Math.PI * 0.75 + (bent ? 0.86 : 0.42) * Math.PI * 1.5;
  line(ctx, x, y, x + Math.cos(na) * 46, y + Math.sin(na) * 46, 7, room.lie);
  circle(ctx, x, y, 10, room.ink);
  ctx.font = "bold 17px Georgia, serif"; ctx.textAlign = "center"; ctx.fillStyle = room.ink;
  ctx.fillText("SPRING", x, y + 34);
}

function drawCalendar(ctx, room, x, y, forged) {
  box(ctx, x - 62, y - 74, 124, 148, room.face);
  box(ctx, x - 62, y - 74, 124, 36, room.lie);
  ctx.strokeStyle = room.metalDark; ctx.lineWidth = 5; ctx.strokeRect(x - 62, y - 74, 124, 148);
  circle(ctx, x - 36, y - 74, 8, room.metalDark);
  circle(ctx, x + 36, y - 74, 8, room.metalDark);
  ctx.textAlign = "center"; ctx.fillStyle = "#ffffff";
  ctx.font = "bold 24px Georgia, serif";
  ctx.fillText("DEC", x, y - 48);
  ctx.fillStyle = room.ink; ctx.font = "bold 64px Georgia, serif";
  ctx.fillText(forged ? "18" : "16", x, y + 22);
  ctx.font = "bold 19px Georgia, serif"; ctx.fillStyle = room.metalDark;
  ctx.fillText(forged ? "THURSDAY" : "WEDNESDAY", x, y + 58);
}

function drawWeight(ctx, room, x, y, hoisted) {
  const top = 470, wy = hoisted ? y - 96 : y;
  for (let ly = top; ly < wy - 44; ly += 17) ring(ctx, x, ly, 8, 4, room.metal);
  ctx.beginPath();
  ctx.moveTo(x - 30, wy - 46); ctx.lineTo(x + 30, wy - 46);
  ctx.lineTo(x + 22, wy + 52); ctx.lineTo(x - 22, wy + 52);
  ctx.closePath(); ctx.fillStyle = room.metal; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = room.metalDark; ctx.stroke();
  line(ctx, x - 24, wy - 8, x + 24, wy - 8, 5, room.metalDark);
  line(ctx, x - 23, wy + 22, x + 23, wy + 22, 5, room.metalDark);
}

function drawBench(ctx, room, toolAt, toolMissing) {
  box(ctx, 56, 756, 560, 20, room.metalDark);
  box(ctx, 84, 776, 22, 44, room.metalDark);
  box(ctx, 556, 776, 22, 44, room.metalDark);
  // jars, screws and a spare gear on the bench
  circle(ctx, 118, 724, 30, room.glass);
  ring(ctx, 118, 724, 30, 5, room.metalDark);
  drawGear(ctx, 392, 716, 30, 9, 0.5, room.metal, room.metalDark, room.accent);
  drawGear(ctx, 592, 734, 24, 8, 1.2, room.trim, room.metalDark, room.face);
  for (let i = 0; i < 5; i++) circle(ctx, 180 + i * 26, 742 - (i % 2) * 8, 6, room.accent);
  if (!toolMissing) {
    // brass screwdriver lying at the anchor
    ctx.save(); ctx.translate(toolAt.x, toolAt.y); ctx.rotate(-0.32);
    box(ctx, -74, -11, 74, 22, room.cloth);
    box(ctx, -74, -11, 14, 22, room.accent);
    line(ctx, 0, 0, 82, 0, 10, room.metal);
    ctx.beginPath(); ctx.moveTo(82, -7); ctx.lineTo(104, 0); ctx.lineTo(82, 7);
    ctx.closePath(); ctx.fillStyle = room.metalDark; ctx.fill();
    ctx.restore();
  } else {
    ctx.save(); ctx.globalAlpha = 0.35;
    ctx.setLineDash([8, 8]); ring(ctx, toolAt.x, toolAt.y, 46, 4, room.accent);
    ctx.restore();
  }
}

export function drawPanel(ctx, room, lies, tampered, t) {
  const at = (kind) => lies.find((l) => l.kind === kind);
  drawWall(ctx, room);
  // orbiting decorative gears, same in both panels
  const spin = t * 0.25;
  drawGear(ctx, 300, 128, 52, 11, spin, room.trim, room.metalDark, room.face);
  drawGear(ctx, 706, 116, 44, 10, -spin * 1.3, room.metal, room.metalDark, room.accent);
  drawGear(ctx, 92, 420, 46, 10, -spin, room.metal, room.metalDark, room.face);
  drawGear(ctx, 916, 428, 54, 12, spin * 0.8, room.trim, room.metalDark, room.accent);
  drawGear(ctx, 250, 636, 38, 9, spin * 1.6, room.metal, room.metalDark, room.face);
  // the repainted gear (lie)
  const gearAt = at("gearColour");
  drawGear(ctx, gearAt.x, gearAt.y, 80, 12, spin * 0.6,
           tampered ? room.lie : room.metal, room.metalDark, room.accent);
  // hanging chains either side of the clock
  for (const cx of [268, 732]) {
    for (let y = 196; y < 470; y += 18) ring(ctx, cx, y, 8, 4, room.metal);
    circle(ctx, cx, 486, 17, room.metal);
    ring(ctx, cx, 486, 17, 4, room.metalDark);
  }
  drawBell(ctx, room, at("bellCrack").x, at("bellCrack").y, tampered);
  // corner plate + rivet (lie: one rivet gone)
  const rivetAt = at("rivet");
  box(ctx, rivetAt.x - 66, rivetAt.y - 56, 132, 112, room.metalDark);
  ctx.strokeStyle = room.trim; ctx.lineWidth = 4;
  ctx.strokeRect(rivetAt.x - 66, rivetAt.y - 56, 132, 112);
  for (const [dx, dy] of [[-44, -34], [44, -34], [-44, 34], [44, 34]]) {
    circle(ctx, rivetAt.x + dx, rivetAt.y + dy, 10, room.accent);
    line(ctx, rivetAt.x + dx - 6, rivetAt.y + dy, rivetAt.x + dx + 6, rivetAt.y + dy, 3, room.ink);
  }
  if (!tampered) {
    circle(ctx, rivetAt.x, rivetAt.y, 13, room.accent);
    line(ctx, rivetAt.x - 8, rivetAt.y, rivetAt.x + 8, rivetAt.y, 4, room.ink);
  } else {
    circle(ctx, rivetAt.x, rivetAt.y, 13, room.wallDeep);
    ring(ctx, rivetAt.x, rivetAt.y, 13, 3, room.trim);
  }
  drawClock(ctx, room, lies, tampered, t);
  drawKey(ctx, room, at("windingKey").x, at("windingKey").y, tampered);
  drawCalendar(ctx, room, at("calendar").x, at("calendar").y, tampered);
  drawGauge(ctx, room, at("gaugeNeedle").x, at("gaugeNeedle").y, tampered);
  drawMoonDial(ctx, room, at("moonPhase").x, at("moonPhase").y, tampered);
  // pendulum: rod from the clock case to the bob (lie: bob reshaped)
  const bobAt = at("pendulumBob");
  const sway = Math.sin(t * 1.6) * 7;
  line(ctx, 500, 566, bobAt.x + sway, bobAt.y - 44, 8, room.metal);
  if (tampered) {
    ctx.save(); ctx.translate(bobAt.x + sway, bobAt.y); ctx.rotate(Math.PI / 4);
    box(ctx, -42, -42, 84, 84, room.metal);
    ctx.strokeStyle = room.metalDark; ctx.lineWidth = 6; ctx.strokeRect(-42, -42, 84, 84);
    circle(ctx, 0, 0, 15, room.accent);
    ctx.restore();
  } else {
    circle(ctx, bobAt.x + sway, bobAt.y, 50, room.metal);
    ring(ctx, bobAt.x + sway, bobAt.y, 50, 7, room.metalDark);
    circle(ctx, bobAt.x + sway, bobAt.y, 17, room.accent);
    ring(ctx, bobAt.x + sway, bobAt.y, 17, 4, room.metalDark);
  }
  drawWeight(ctx, room, at("weight").x, at("weight").y, tampered);
  drawBench(ctx, room, at("benchTool"), tampered);
  // picture frame
  ctx.strokeStyle = room.trim; ctx.lineWidth = 10; ctx.strokeRect(5, 5, PANEL_W - 10, PANEL_H - 10);
  ctx.strokeStyle = room.metalDark; ctx.lineWidth = 3; ctx.strokeRect(16, 16, PANEL_W - 32, PANEL_H - 32);
}
