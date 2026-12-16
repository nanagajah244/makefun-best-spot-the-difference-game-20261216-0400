// CHRONO VAULT — scene definitions: six clock rooms, twelve gear lies each.
// Every difference is an anchor in normalized panel space (0..1000 x 0..820)
// plus a kind the renderer knows how to lie about on the right-hand panel.

export const PANEL_W = 1000;
export const PANEL_H = 820;

export const ROOMS = [
  {
    id: 0, name: "ROOM I · BRASS OBSERVATORY", motif: "arches", numerals: "roman",
    wall: "#2b1d3a", wallDeep: "#1a1128", trim: "#c9973f", metal: "#e0aa4e",
    metalDark: "#8a5f22", face: "#f6e7c8", ink: "#33241a", accent: "#ffcf6b",
    glass: "#7fd4ff", cloth: "#5b2a6e", lie: "#ff5470",
  },
  {
    id: 1, name: "ROOM II · VERDIGRIS TOWER", motif: "bricks", numerals: "arabic",
    wall: "#123332", wallDeep: "#0a201f", trim: "#3fa08c", metal: "#57bfa4",
    metalDark: "#22665a", face: "#eef3d8", ink: "#17352e", accent: "#ffe08a",
    glass: "#a8ecff", cloth: "#274e5e", lie: "#ff6b6b",
  },
  {
    id: 2, name: "ROOM III · ROSEWOOD MANTEL", motif: "panels", numerals: "roman",
    wall: "#3d1622", wallDeep: "#260d16", trim: "#b87355", metal: "#d99a6c",
    metalDark: "#7c4526", face: "#fbeed3", ink: "#3a1c14", accent: "#ffb37a",
    glass: "#ffd9a0", cloth: "#6e2438", lie: "#6be8ff",
  },
  {
    id: 3, name: "ROOM IV · IRON FOUNDRY REGULATOR", motif: "rivets", numerals: "arabic",
    wall: "#23272e", wallDeep: "#14171c", trim: "#e07b39", metal: "#c8ccd4",
    metalDark: "#5c6470", face: "#f2ede0", ink: "#22262c", accent: "#ff9c4a",
    glass: "#ffb37a", cloth: "#37404c", lie: "#7dffcb",
  },
  {
    id: 4, name: "ROOM V · PORCELAIN SALON", motif: "diamonds", numerals: "roman",
    wall: "#27405e", wallDeep: "#16273c", trim: "#e8e3d5", metal: "#d9b45b",
    metalDark: "#8a6d2f", face: "#fdfaf0", ink: "#24344d", accent: "#8fd0ff",
    glass: "#cfeaff", cloth: "#3e5f8a", lie: "#ff5470",
  },
  {
    id: 5, name: "ROOM VI · MIDNIGHT ASTRONOMICAL", motif: "stars", numerals: "arabic",
    wall: "#101736", wallDeep: "#080d24", trim: "#8fa7ff", metal: "#c9d4ff",
    metalDark: "#4c5da8", face: "#e9ecff", ink: "#141c3d", accent: "#ffe98a",
    glass: "#aebfff", cloth: "#232c5e", lie: "#ffb347",
  },
];

// The twelve lie kinds, in hunt order. `at` is the anchor the click must land
// near; the renderer draws the honest element there on the left panel and the
// tampered one on the right.
export const LIE_KINDS = [
  { kind: "hourHand",    label: "hour hand rewound",     at: [500, 330], r: 95 },
  { kind: "numeral",     label: "numeral swapped",       at: [500, 138], r: 72 },
  { kind: "gearColour",  label: "gear repainted",        at: [178, 250], r: 88 },
  { kind: "rivet",       label: "rivet vanished",        at: [884, 96],  r: 66 },
  { kind: "bellCrack",   label: "bell cracked",          at: [118, 108], r: 82 },
  { kind: "windingKey",  label: "key flipped",           at: [822, 300], r: 84 },
  { kind: "moonPhase",   label: "moon shifted",          at: [500, 560], r: 80 },
  { kind: "gaugeNeedle", label: "gauge needle bent",     at: [846, 548], r: 82 },
  { kind: "pendulumBob", label: "pendulum bob reshaped", at: [500, 726], r: 80 },
  { kind: "calendar",    label: "calendar date forged",  at: [150, 560], r: 84 },
  { kind: "weight",      label: "weight hoisted",        at: [716, 688], r: 80 },
  { kind: "benchTool",   label: "tool spirited away",    at: [292, 742], r: 88 },
];

// Per-room jitter so the anchors breathe a little between rooms while the
// interaction grammar stays identical. Deterministic table, no randomness.
const JITTER = [
  [0, 0], [14, -8], [-16, 10], [10, 14], [-12, -12], [18, 6],
];

export function roomLies(roomId) {
  const [jx, jy] = JITTER[roomId % JITTER.length];
  return LIE_KINDS.map((lie, i) => ({
    id: i,
    kind: lie.kind,
    label: lie.label,
    x: lie.at[0] + (i % 2 === 0 ? jx : -jx),
    y: lie.at[1] + (i % 3 === 0 ? jy : -jy),
    r: lie.r,
  }));
}

export const ROMAN = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
export const ARABIC = ["12", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11"];
export const ROOM_SECONDS = 210;
export const HINTS_PER_ROOM = 3;
export const TOTAL_LIES = 72;
