// room-art.js — draws the whole study in one frame: bookshelf, stained-glass
// window, painting, grandfather clock, desk, safe and the twice-locked door.
// All art is original canvas vector work; lamplight and moonlight do the mood.

export const W = 1280;
export const H = 800;

// Clickable regions, in canvas coordinates. main.js hit-tests these.
export const HOTSPOTS = [
  { id: 'book', label: 'Red book "Horology"', x: 238, y: 196, w: 34, h: 92 },
  { id: 'drawer', label: 'Desk drawer', x: 392, y: 520, w: 150, h: 62 },
  { id: 'desk', label: 'Her desk', x: 196, y: 462, w: 190, h: 58 },
  { id: 'lamp', label: 'Lamp', x: 214, y: 372, w: 74, h: 96 },
  { id: 'window', label: 'Stained-glass window', x: 386, y: 126, w: 164, h: 232 },
  { id: 'plant', label: 'Fern', x: 548, y: 452, w: 76, h: 128 },
  { id: 'painting', label: 'Painting of a key', x: 612, y: 132, w: 156, h: 168 },
  { id: 'clock', label: 'Grandfather clock', x: 806, y: 112, w: 118, h: 468 },
  { id: 'safe', label: 'Keypad safe', x: 648, y: 486, w: 140, h: 138 },
  { id: 'padlock', label: 'Door padlock', x: 1012, y: 352, w: 58, h: 74 },
  { id: 'dial', label: 'Symbol dial lock', x: 1082, y: 344, w: 62, h: 88 },
  { id: 'door', label: 'Study door', x: 984, y: 138, w: 172, h: 200 },
  { id: 'rug', label: 'Rug', x: 470, y: 624, w: 300, h: 52 },
];

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

export function drawRoom(ctx, state, t, hoverId) {
  drawWallsAndFloor(ctx);
  drawWindow(ctx, t);
  drawPainting(ctx);
  drawBookshelf(ctx, state);
  drawClock(ctx, state, t);
  drawDoor(ctx, state);
  drawDesk(ctx, state, t);
  drawSafe(ctx, state);
  drawPlant(ctx, t);
  drawRug(ctx);
  drawDustAndVignette(ctx, t);
  if (hoverId) drawHoverGlow(ctx, hoverId);
  if (state.sparkle) drawSparkles(ctx, state.sparkle, t);
}

function drawWallsAndFloor(ctx) {
  ctx.fillStyle = grad(ctx, 0, 56, 0, 680, [[0, '#2c2438'], [0.7, '#3a2d42'], [1, '#241c2e']]);
  ctx.fillRect(0, 56, W, 624);
  // damask wallpaper diamonds
  ctx.fillStyle = 'rgba(214,178,106,0.07)';
  for (let y = 92; y < 540; y += 44) {
    for (let x = 40 + ((y / 44) % 2) * 22; x < W; x += 44) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-5, -5, 10, 10);
      ctx.restore();
    }
  }
  // wainscot
  ctx.fillStyle = '#241a20';
  ctx.fillRect(0, 520, W, 44);
  ctx.fillStyle = '#4a3428';
  ctx.fillRect(0, 516, W, 6);
  // floorboards in perspective
  ctx.fillStyle = grad(ctx, 0, 560, 0, 680, [[0, '#4b3220'], [1, '#2e1d12']]);
  ctx.fillRect(0, 560, W, 120);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let i = -8; i <= 8; i++) {
    ctx.beginPath();
    ctx.moveTo(640 + i * 70, 560);
    ctx.lineTo(640 + i * 150, 680);
    ctx.stroke();
  }
  for (const y of [584, 612, 646]) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
}

function drawWindow(ctx, t) {
  const x = 386, y = 126, w = 164, h = 232;
  // moonlight spill
  const spill = ctx.createRadialGradient(x + w / 2, y + 90, 20, x + w / 2, y + 90, 330);
  spill.addColorStop(0, 'rgba(150,180,255,0.20)');
  spill.addColorStop(1, 'rgba(150,180,255,0)');
  ctx.fillStyle = spill;
  ctx.fillRect(x - 220, y - 40, w + 440, h + 320);
  // frame + arch
  ctx.fillStyle = '#1d1420';
  rr(ctx, x - 10, y - 10, w + 20, h + 20, 70); ctx.fill();
  const sky = grad(ctx, 0, y, 0, y + h, [[0, '#16264d'], [0.6, '#274a7c'], [1, '#3d6a96']]);
  ctx.fillStyle = sky;
  rr(ctx, x, y, w, h, 62); ctx.fill();
  ctx.save();
  rr(ctx, x, y, w, h, 62); ctx.clip();
  // stars + rain
  ctx.fillStyle = 'rgba(255,255,240,0.85)';
  for (let i = 0; i < 40; i++) {
    const sx = x + ((i * 67) % w), sy = y + ((i * 41) % 150);
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.strokeStyle = 'rgba(190,215,255,0.35)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 26; i++) {
    const rx = x + ((i * 53 + Math.floor(t / 30)) % w);
    const ry = y + ((i * 97 + Math.floor(t / 6)) % h);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 14); ctx.stroke();
  }
  // crescent moon — first dial symbol, hidden in plain sight
  ctx.fillStyle = '#f6e7b8';
  ctx.beginPath(); ctx.arc(x + 112, y + 66, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1d3560';
  ctx.beginPath(); ctx.arc(x + 128, y + 56, 26, 0, Math.PI * 2); ctx.fill();
  // rooftops
  ctx.fillStyle = '#101a30';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 196); ctx.lineTo(x + 40, y + 172); ctx.lineTo(x + 78, y + 196);
  ctx.lineTo(x + 118, y + 180); ctx.lineTo(x + w, y + 200); ctx.lineTo(x + w, y + h);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  for (const [wx, wy] of [[30, 206], [66, 214], [104, 204], [138, 216]]) ctx.fillRect(x + wx, y + wy, 7, 9);
  ctx.restore();
  // lead came cross
  ctx.strokeStyle = '#120c16';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + 118); ctx.lineTo(x + w, y + 118); ctx.stroke();
  ctx.strokeStyle = '#5a4030';
  ctx.lineWidth = 4;
  rr(ctx, x - 10, y - 10, w + 20, h + 20, 70); ctx.stroke();
}

function drawPainting(ctx) {
  const x = 612, y = 132, w = 156, h = 168;
  ctx.fillStyle = '#6d5222';
  rr(ctx, x - 9, y - 9, w + 18, h + 18, 6); ctx.fill();
  ctx.fillStyle = '#c9a24d';
  rr(ctx, x - 4, y - 4, w + 8, h + 8, 4); ctx.fill();
  const sea = grad(ctx, 0, y, 0, y + h, [[0, '#23365e'], [0.55, '#31577e'], [1, '#16283f']]);
  ctx.fillStyle = sea;
  ctx.fillRect(x, y, w, h);
  // moon + harbour
  ctx.fillStyle = '#f2dfae';
  ctx.beginPath(); ctx.arc(x + 122, y + 34, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(242,223,174,0.35)';
  ctx.fillRect(x + 112, y + 96, 20, 60);
  ctx.fillStyle = '#0e1a2c';
  ctx.fillRect(x, y + 128, w, 40);
  ctx.fillStyle = '#ffd98a';
  for (let i = 0; i < 9; i++) ctx.fillRect(x + 10 + i * 16, y + 138 + (i % 3) * 8, 5, 6);
  // the great key — third dial symbol
  ctx.save();
  ctx.translate(x + 66, y + 74);
  ctx.rotate(-0.5);
  ctx.strokeStyle = '#e8c56a';
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(-34, 0, 20, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(58, 0); ctx.stroke();
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(38, 0); ctx.lineTo(38, 20); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(56, 0); ctx.lineTo(56, 26); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = 'rgba(246,231,184,0.9)';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('E.', x + w - 26, y + h - 10);
}

const BOOK_COLORS = ['#7a3b3b', '#3b5a7a', '#4a6b4f', '#8a6d3b', '#5b4470', '#94502e', '#37555a', '#71384f'];

function drawBookshelf(ctx, state) {
  const x = 112, y = 128, w = 226, h = 436;
  ctx.fillStyle = '#2e1d12';
  rr(ctx, x - 8, y - 12, w + 16, h + 16, 6); ctx.fill();
  ctx.fillStyle = '#3d2817';
  ctx.fillRect(x, y, w, h);
  for (let shelf = 0; shelf < 4; shelf++) {
    const sy = y + 14 + shelf * 108;
    let bx = x + 12;
    let i = 0;
    while (bx < x + w - 26) {
      const bw = 16 + ((shelf * 7 + i * 13) % 14);
      const bh = 78 + ((shelf * 11 + i * 7) % 16);
      const isRedBook = shelf === 0 && bx >= 232 && bx < 262;
      ctx.fillStyle = isRedBook ? '#a52a2a' : BOOK_COLORS[(shelf * 3 + i) % BOOK_COLORS.length];
      ctx.fillRect(bx, sy + 94 - bh, bw, bh);
      ctx.fillStyle = 'rgba(255,225,160,0.75)';
      ctx.fillRect(bx + 3, sy + 94 - bh + 8, bw - 6, 3);
      ctx.fillRect(bx + 3, sy + 86, bw - 6, 3);
      if (isRedBook) {
        ctx.save();
        ctx.translate(bx + bw / 2 + 4, sy + 62);
        ctx.rotate(-Math.PI / 2);
        ctx.fillStyle = '#ffe9b0';
        ctx.font = 'bold 11px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('HOROLOGY', 0, 0);
        ctx.restore();
        if (!state.flags.bookKeyTaken) {
          ctx.strokeStyle = 'rgba(255,217,138,0.85)';
          ctx.lineWidth = 2;
          ctx.strokeRect(bx - 2, sy + 94 - bh - 2, bw + 4, bh + 4);
        }
      }
      bx += bw + 3;
      i++;
    }
    ctx.fillStyle = '#54371f';
    ctx.fillRect(x + 4, sy + 94, w - 8, 10);
  }
  // a small globe on top shelf end
  ctx.fillStyle = '#7fa6b8';
  ctx.beginPath(); ctx.arc(x + w - 34, y + 66, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5d8a5f';
  ctx.beginPath(); ctx.arc(x + w - 42, y + 58, 10, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + w - 24, y + 76, 8, 0, Math.PI * 2); ctx.fill();
}

export function drawClockFace(ctx, cx, cy, r, fixed) {
  ctx.fillStyle = '#f3e5c3';
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = Math.max(3, r * 0.07);
  ctx.stroke();
  ctx.fillStyle = '#3a2a18';
  ctx.font = `bold ${Math.round(r * 0.34)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const numerals = ['XII', 'III', 'VI', 'IX'];
  const spots = [[0, -0.72], [0.72, 0], [0, 0.72], [-0.72, 0]];
  numerals.forEach((n, i) => ctx.fillText(n, cx + spots[i][0] * r, cy + spots[i][1] * r));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.sin(a) * r * 0.86, cy - Math.cos(a) * r * 0.86, Math.max(1.6, r * 0.035), 0, Math.PI * 2);
    ctx.fill();
  }
  // hands stopped at 7:25 — the safe code, hidden in plain sight
  const hourA = ((7 + 25 / 60) / 12) * Math.PI * 2;
  const minA = (25 / 60) * Math.PI * 2;
  ctx.strokeStyle = '#2a1d10';
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(4, r * 0.09);
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(hourA) * r * 0.52, cy - Math.cos(hourA) * r * 0.52); ctx.stroke();
  ctx.lineWidth = Math.max(3, r * 0.06);
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(minA) * r * 0.78, cy - Math.cos(minA) * r * 0.78); ctx.stroke();
  ctx.fillStyle = '#8a6d3b';
  ctx.beginPath(); ctx.arc(cx, cy, Math.max(3, r * 0.09), 0, Math.PI * 2); ctx.fill();
  if (fixed) {
    ctx.fillStyle = '#7a5a22';
    ctx.font = `italic ${Math.round(r * 0.26)}px Georgia, serif`;
    ctx.fillText('tick · tock', cx, cy + r * 0.42);
  }
  ctx.textBaseline = 'alphabetic';
}

function drawClock(ctx, state, t) {
  const x = 806, y = 112, w = 118, h = 468;
  const f = state.flags;
  ctx.fillStyle = '#33200f';
  rr(ctx, x - 8, y - 14, w + 16, h + 18, 10); ctx.fill();
  ctx.fillStyle = grad(ctx, x, 0, x + w, 0, [[0, '#5a3a1e'], [0.5, '#6f4826'], [1, '#4a2f16']]);
  rr(ctx, x, y, w, h, 8); ctx.fill();
  // arched hood + finials
  ctx.fillStyle = '#6f4826';
  ctx.beginPath(); ctx.arc(x + w / 2, y + 58, 58, Math.PI, 0); ctx.fill();
  for (const fx of [x + 8, x + w / 2, x + w - 8]) {
    ctx.fillStyle = '#c9a24d';
    ctx.beginPath(); ctx.arc(fx, y - 18, 7, 0, Math.PI * 2); ctx.fill();
  }
  drawClockFace(ctx, x + w / 2, y + 66, 46, f.clockFixed);
  // glazed trunk with pendulum
  ctx.fillStyle = 'rgba(16,20,34,0.88)';
  rr(ctx, x + 18, y + 140, w - 36, 238, 8); ctx.fill();
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 3;
  rr(ctx, x + 18, y + 140, w - 36, 238, 8); ctx.stroke();
  const swing = f.clockFixed ? Math.sin(t / 480) * 0.34 : 0.1;
  const px = x + w / 2, py = y + 150;
  const bobX = px + Math.sin(swing) * 190;
  const bobY = py + Math.cos(swing) * 190;
  ctx.strokeStyle = '#c9a24d';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(bobX, bobY); ctx.stroke();
  const bob = ctx.createRadialGradient(bobX - 8, bobY - 8, 4, bobX, bobY, 30);
  bob.addColorStop(0, '#ffe9b0'); bob.addColorStop(1, '#9a742e');
  ctx.fillStyle = bob;
  ctx.beginPath(); ctx.arc(bobX, bobY, 27, 0, Math.PI * 2); ctx.fill();
  // weights
  ctx.fillStyle = '#7d6435';
  rr(ctx, x + 30, y + 190, 12, 84, 6); ctx.fill();
  rr(ctx, x + w - 42, y + 214, 12, 84, 6); ctx.fill();
  // side panel / compartment
  if (f.clockPanelOpen && !f.clockFixed) {
    ctx.fillStyle = '#120c08';
    rr(ctx, x + 24, y + 392, w - 48, 58, 6); ctx.fill();
    ctx.strokeStyle = '#c9a24d';
    ctx.setLineDash([5, 5]);
    ctx.beginPath(); ctx.arc(x + w / 2, y + 421, 20, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#e8c56a';
    ctx.font = '12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('a gear belongs here', x + w / 2, y + 466);
  } else if (f.compartmentOpen) {
    ctx.fillStyle = '#1d1208';
    rr(ctx, x + 24, y + 392, w - 48, 58, 6); ctx.fill();
    ctx.strokeStyle = '#c9a24d';
    ctx.lineWidth = 2;
    rr(ctx, x + 24, y + 392, w - 48, 58, 6); ctx.stroke();
    if (!f.padlockOpen && !state.inventory.includes('finalKey')) {
      drawKeyShape(ctx, x + w / 2, y + 421, 1.1, '#e8c56a');
    }
  } else {
    ctx.strokeStyle = 'rgba(201,162,77,0.55)';
    ctx.lineWidth = 2;
    rr(ctx, x + 24, y + 392, w - 48, 58, 6); ctx.stroke();
    ctx.fillStyle = '#c9a24d';
    for (const [sx, sy] of [[30, 398], [w - 30, 398], [30, 444], [w - 30, 444]]) {
      ctx.beginPath(); ctx.arc(x + sx, y + sy, 3.4, 0, Math.PI * 2); ctx.fill();
    }
  }
  // plinth
  ctx.fillStyle = '#3d2817';
  ctx.fillRect(x - 6, y + h - 26, w + 12, 26);
}

export function drawKeyShape(ctx, cx, cy, scale, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(-16, 0, 10, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(26, 0); ctx.stroke();
  ctx.lineWidth = 4.4;
  ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(16, 11); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(25, 0); ctx.lineTo(25, 14); ctx.stroke();
  ctx.restore();
}

export function drawSymbol(ctx, symbol, cx, cy, size, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2.4, size * 0.14);
  ctx.lineCap = 'round';
  if (symbol === 'moon') {
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.68, -1.15, 1.15, true);
    ctx.quadraticCurveTo(size * 0.12, 0, Math.cos(-1.15) * size * 0.68, Math.sin(-1.15) * size * 0.68);
    ctx.closePath(); ctx.fill();
  } else if (symbol === 'gear') {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * size * 0.42, Math.sin(a) * size * 0.42);
      ctx.lineTo(Math.cos(a) * size * 0.72, Math.sin(a) * size * 0.72);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(0, 0, size * 0.48, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, size * 0.16, 0, Math.PI * 2); ctx.fill();
  } else if (symbol === 'key') {
    drawKeyShape(ctx, 0, 0, size / 26, color);
  } else if (symbol === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const r = i % 2 === 0 ? size * 0.72 : size * 0.3;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  } else if (symbol === 'bell') {
    ctx.beginPath();
    ctx.arc(0, -size * 0.08, size * 0.5, Math.PI, 0);
    ctx.lineTo(size * 0.62, size * 0.42);
    ctx.lineTo(-size * 0.62, size * 0.42);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(0, size * 0.58, size * 0.16, 0, Math.PI * 2); ctx.fill();
  } else { // rose
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * size * 0.34, Math.sin(a) * size * 0.34, size * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath(); ctx.arc(0, 0, size * 0.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawDoor(ctx, state) {
  const x = 984, y = 138, w = 172, h = 442;
  const f = state.flags;
  ctx.fillStyle = '#1d1208';
  rr(ctx, x - 12, y - 12, w + 24, h + 14, 8); ctx.fill();
  const wood = grad(ctx, x, 0, x + w, 0, [[0, '#4a2f16'], [0.5, '#5f3d1f'], [1, '#3d2817']]);
  ctx.fillStyle = wood;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(x + (w / 5) * i, y); ctx.lineTo(x + (w / 5) * i, y + h); ctx.stroke();
  }
  // panels
  ctx.strokeStyle = '#2e1d12';
  ctx.lineWidth = 5;
  rr(ctx, x + 22, y + 26, w - 44, 150, 6); ctx.stroke();
  rr(ctx, x + 22, y + 330, w - 44, 86, 6); ctx.stroke();
  // transom glow when open
  if (f.padlockOpen && f.dialOpen) {
    ctx.fillStyle = 'rgba(255,224,150,0.9)';
    ctx.fillRect(x + 6, y + 6, w - 12, 10);
  }
  // iron strap hinges
  ctx.fillStyle = '#22242c';
  ctx.fillRect(x, y + 70, 64, 14);
  ctx.fillRect(x, y + 380, 64, 14);
  // handle
  ctx.strokeStyle = '#c9a24d';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(x + 34, y + 262, 15, 0, Math.PI * 2); ctx.stroke();
  // padlock (lock 1)
  drawPadlock(ctx, 1041, 389, f.padlockOpen);
  // symbol dial plate (lock 2)
  ctx.fillStyle = '#2b2e38';
  rr(ctx, 1082, 344, 62, 88, 10); ctx.fill();
  ctx.strokeStyle = '#c9a24d';
  ctx.lineWidth = 2.4;
  rr(ctx, 1082, 344, 62, 88, 10); ctx.stroke();
  const symbols = f.dialOpen ? ['moon', 'gear', 'key'] : ['star', 'bell', 'rose'];
  symbols.forEach((s, i) => {
    ctx.fillStyle = '#171a22';
    rr(ctx, 1090, 352 + i * 27, 46, 22, 5); ctx.fill();
    drawSymbol(ctx, s, 1113, 363 + i * 27, 15, f.dialOpen ? '#8fe3a8' : '#e8c56a');
  });
  ctx.fillStyle = '#e8dcc0';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(f.padlockOpen && f.dialOpen ? 'UNLOCKED' : 'TWO LOCKS', x + w / 2, y + h - 14);
}

export function drawPadlock(ctx, cx, cy, open) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = '#b9c0cc';
  ctx.lineWidth = 7;
  ctx.beginPath();
  if (open) ctx.arc(8, -14, 17, Math.PI * 0.95, Math.PI * 2.05);
  else ctx.arc(0, -12, 17, Math.PI, 0);
  ctx.stroke();
  const body = ctx.createLinearGradient(-24, 0, 24, 40);
  body.addColorStop(0, '#8a6d3b'); body.addColorStop(0.5, '#c9a24d'); body.addColorStop(1, '#7a5a22');
  ctx.fillStyle = body;
  rr(ctx, -25, -12, 50, 46, 8); ctx.fill();
  ctx.strokeStyle = '#5a4318';
  ctx.lineWidth = 2;
  rr(ctx, -25, -12, 50, 46, 8); ctx.stroke();
  ctx.fillStyle = '#2a1d10';
  ctx.beginPath(); ctx.arc(0, 8, 6.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-2.6, 10, 5.2, 13);
  ctx.restore();
}

function drawDesk(ctx, state, t) {
  const f = state.flags;
  // lamp glow first
  const flicker = 0.9 + Math.sin(t / 130) * 0.04 + Math.sin(t / 47) * 0.03;
  const glow = ctx.createRadialGradient(251, 408, 10, 251, 408, 300 * flicker);
  glow.addColorStop(0, 'rgba(255,196,96,0.34)');
  glow.addColorStop(1, 'rgba(255,196,96,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 120, 640, 560);
  // desktop
  ctx.fillStyle = '#54371f';
  rr(ctx, 178, 492, 392, 26, 6); ctx.fill();
  ctx.fillStyle = '#6f4826';
  rr(ctx, 178, 486, 392, 14, 6); ctx.fill();
  // legs + drawer bank
  ctx.fillStyle = '#3d2817';
  ctx.fillRect(196, 518, 20, 118);
  ctx.fillStyle = '#4a2f16';
  rr(ctx, 384, 514, 168, 122, 6); ctx.fill();
  // the locked drawer (lock 3)
  ctx.fillStyle = f.drawerOpen ? '#241708' : '#5f3d1f';
  rr(ctx, 392, 520, 150, 62, 5); ctx.fill();
  ctx.strokeStyle = '#c9a24d';
  ctx.lineWidth = 2.2;
  rr(ctx, 392, 520, 150, 62, 5); ctx.stroke();
  if (f.drawerOpen) {
    ctx.fillStyle = '#6f4826';
    rr(ctx, 386, 574, 162, 20, 4); ctx.fill();
    if (!f.drawerLooted) {
      ctx.fillStyle = '#f3e5c3';
      ctx.save();
      ctx.translate(452, 546); ctx.rotate(-0.12);
      ctx.fillRect(-34, -16, 68, 32);
      ctx.strokeStyle = '#8a6d3b'; ctx.strokeRect(-34, -16, 68, 32);
      ctx.restore();
    }
  } else {
    ctx.fillStyle = '#c9a24d';
    ctx.beginPath(); ctx.arc(467, 551, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2a1d10';
    ctx.beginPath(); ctx.arc(467, 548, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(465.4, 550, 3.2, 8);
  }
  ctx.fillStyle = '#e8dcc0';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(f.drawerOpen ? 'DRAWER OPEN' : 'LOCKED DRAWER', 467, 606);
  // second drawer, papers, pocket watch, cup
  ctx.strokeStyle = 'rgba(201,162,77,0.5)';
  rr(ctx, 392, 592, 150, 36, 5); ctx.stroke();
  ctx.fillStyle = '#efe3c8';
  ctx.save(); ctx.translate(330, 476); ctx.rotate(0.08); ctx.fillRect(-52, -10, 104, 16); ctx.restore();
  ctx.save(); ctx.translate(348, 468); ctx.rotate(-0.14); ctx.fillRect(-44, -9, 88, 15); ctx.restore();
  ctx.strokeStyle = '#c9a24d';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(452, 472, 15, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#f3e5c3';
  ctx.beginPath(); ctx.arc(452, 472, 12, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2a1d10';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(452, 472); ctx.lineTo(446, 464); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(452, 472); ctx.lineTo(459, 476); ctx.stroke();
  // lamp
  ctx.strokeStyle = '#2b2e38';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(251, 486); ctx.lineTo(251, 428); ctx.stroke();
  ctx.fillStyle = '#2b2e38';
  ctx.beginPath(); ctx.ellipse(251, 490, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
  const shade = ctx.createLinearGradient(214, 372, 288, 372);
  shade.addColorStop(0, '#7a3b3b'); shade.addColorStop(0.5, '#a8543f'); shade.addColorStop(1, '#6d3232');
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.moveTo(228, 374); ctx.lineTo(274, 374); ctx.lineTo(292, 424); ctx.lineTo(210, 424);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = `rgba(255,224,150,${0.85 * flicker})`;
  ctx.beginPath(); ctx.ellipse(251, 424, 41, 8, 0, 0, Math.PI * 2); ctx.fill();
}

function drawSafe(ctx, state) {
  const x = 648, y = 486, w = 140, h = 138;
  const f = state.flags;
  ctx.fillStyle = '#191c24';
  rr(ctx, x - 6, y - 6, w + 12, h + 12, 12); ctx.fill();
  const steel = grad(ctx, x, y, x + w, y + h, [[0, '#3c4353'], [0.5, '#2e3442'], [1, '#222733']]);
  ctx.fillStyle = steel;
  rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = '#12151d';
  ctx.lineWidth = 3;
  rr(ctx, x, y, w, h, 10); ctx.stroke();
  if (f.safeOpen) {
    ctx.fillStyle = '#141922';
    rr(ctx, x + 14, y + 14, w - 28, h - 28, 8); ctx.fill();
    ctx.strokeStyle = '#39404f';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + 18, y + 72); ctx.lineTo(x + w - 18, y + 72); ctx.stroke();
    ctx.fillStyle = '#5a4470';
    rr(ctx, x + 30, y + 88, 62, 26, 6); ctx.fill(); // oiled cloth the gear lay on
    if (!f.safeLooted) {
      // the gear waits inside
      drawSymbol(ctx, 'gear', x + w / 2, y + h / 2, 52, '#c9a24d');
    }
    // door swung to the side
    ctx.fillStyle = '#39404f';
    rr(ctx, x + w - 16, y + 8, 26, h - 16, 8); ctx.fill();
    ctx.fillStyle = '#8fe3a8';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('SAFE OPEN', x + w / 2, y + h - 18);
  } else {
    // keypad plate + display
    ctx.fillStyle = '#171a22';
    rr(ctx, x + 34, y + 18, 72, 30, 6); ctx.fill();
    ctx.fillStyle = '#9fe8b0';
    ctx.font = 'bold 19px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('• • • •', x + w / 2, y + 40);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        ctx.fillStyle = '#454d5e';
        rr(ctx, x + 36 + c * 24, y + 58 + r * 22, 19, 17, 4); ctx.fill();
        ctx.fillStyle = '#e8dcc0';
        ctx.font = 'bold 11px Georgia, serif';
        ctx.fillText(String(r * 3 + c + 1), x + 45 + c * 24, y + 71 + r * 22);
      }
    }
    ctx.fillStyle = '#e8dcc0';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.fillText('KEYPAD SAFE', x + w / 2, y + h - 10);
  }
  // rivets
  ctx.fillStyle = '#12151d';
  for (const [rx, ry] of [[12, 12], [w - 12, 12], [12, h - 12], [w - 12, h - 12]]) {
    ctx.beginPath(); ctx.arc(x + rx, y + ry, 4, 0, Math.PI * 2); ctx.fill();
  }
}

function drawPlant(ctx, t) {
  const sway = Math.sin(t / 900) * 3;
  ctx.fillStyle = '#7a4530';
  ctx.beginPath();
  ctx.moveTo(562, 560); ctx.lineTo(610, 560); ctx.lineTo(602, 628); ctx.lineTo(570, 628);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#94502e';
  ctx.fillRect(558, 546, 56, 16);
  ctx.strokeStyle = '#3f6b45';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.32;
    const len = 74 + (i % 3) * 22;
    const ex = 586 + Math.cos(a) * len + sway;
    const ey = 548 + Math.sin(a) * len;
    ctx.beginPath();
    ctx.moveTo(586, 548);
    ctx.quadraticCurveTo(586 + Math.cos(a) * len * 0.6, 548 + Math.sin(a) * len * 0.7, ex, ey + 16);
    ctx.stroke();
    ctx.fillStyle = '#4a7d50';
    ctx.beginPath(); ctx.ellipse(ex, ey + 14, 13, 6, a, 0, Math.PI * 2); ctx.fill();
  }
}

function drawRug(ctx) {
  ctx.save();
  ctx.translate(620, 648);
  ctx.transform(1, 0, -0.18, 0.34, 0, 0);
  ctx.fillStyle = '#5e2f3a';
  rr(ctx, -230, -78, 460, 156, 18); ctx.fill();
  ctx.strokeStyle = '#c9a24d';
  ctx.lineWidth = 5;
  rr(ctx, -214, -62, 428, 124, 14); ctx.stroke();
  ctx.strokeStyle = 'rgba(232,197,106,0.5)';
  ctx.lineWidth = 3;
  rr(ctx, -180, -40, 360, 80, 10); ctx.stroke();
  ctx.fillStyle = 'rgba(232,197,106,0.65)';
  for (let i = -3; i <= 3; i++) {
    ctx.save();
    ctx.translate(i * 56, 0);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-11, -11, 22, 22);
    ctx.restore();
  }
  ctx.restore();
}

function drawDustAndVignette(ctx, t) {
  ctx.fillStyle = 'rgba(255,236,190,0.5)';
  for (let i = 0; i < 34; i++) {
    const dx = (i * 173 + Math.floor(t / 90)) % W;
    const dy = 110 + ((i * 97 + Math.floor(t / 140)) % 500);
    ctx.beginPath(); ctx.arc(dx, dy, 1.6, 0, Math.PI * 2); ctx.fill();
  }
  const v = ctx.createRadialGradient(640, 390, 340, 640, 390, 860);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(5,3,10,0.55)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 56, W, 624);
}

function drawHoverGlow(ctx, hoverId) {
  const spot = HOTSPOTS.find((s) => s.id === hoverId);
  if (!spot) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,217,138,0.95)';
  ctx.lineWidth = 3;
  ctx.shadowColor = 'rgba(255,196,96,0.9)';
  ctx.shadowBlur = 14;
  rr(ctx, spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8, 10);
  ctx.stroke();
  ctx.restore();
}

const SPARKLE_AT = {
  book: [255, 240], drawer: [467, 551], safe: [718, 555],
  clock: [865, 300], door: [1070, 380],
};

function drawSparkles(ctx, where, t) {
  const at = SPARKLE_AT[where];
  if (!at) return;
  ctx.fillStyle = '#ffe9b0';
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + t / 300;
    const r = 26 + ((t / 8 + i * 9) % 46);
    const px = at[0] + Math.cos(a) * r;
    const py = at[1] + Math.sin(a) * r * 0.7;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(a);
    ctx.fillRect(-5, -1.4, 10, 2.8);
    ctx.fillRect(-1.4, -5, 2.8, 10);
    ctx.restore();
  }
}
