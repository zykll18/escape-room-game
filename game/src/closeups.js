// closeups.js — zoomed views: the safe keypad, the door's symbol dial,
// the torn note, the painting and the stopped clock face.
// Each view exports its buttons so main.js can route clicks and keys.

import { rr, drawSymbol, drawClockFace, drawPadlock } from './room-art.js';
import { DIAL_SYMBOLS } from './state.js';

export const CLOSE_BUTTON = { id: 'close', label: 'Step back (Esc)', x: 1078, y: 96, w: 132, h: 42 };

function dimRoom(ctx) {
  ctx.fillStyle = 'rgba(8,5,14,0.72)';
  ctx.fillRect(0, 56, 1280, 624);
}

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = '#241a2e';
  rr(ctx, x - 6, y - 6, w + 12, h + 12, 18); ctx.fill();
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#3a2d42');
  g.addColorStop(1, '#2c2136');
  ctx.fillStyle = g;
  rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = '#c9a24d';
  ctx.lineWidth = 2.4;
  rr(ctx, x, y, w, h, 14); ctx.stroke();
  ctx.fillStyle = '#f3e5c3';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, x + w / 2, y + 46);
}

export function drawCloseButton(ctx, hover) {
  const b = CLOSE_BUTTON;
  ctx.fillStyle = hover ? '#5a4470' : '#3a2d42';
  rr(ctx, b.x, b.y, b.w, b.h, 10); ctx.fill();
  ctx.strokeStyle = '#c9a24d';
  ctx.lineWidth = 2;
  rr(ctx, b.x, b.y, b.w, b.h, 10); ctx.stroke();
  ctx.fillStyle = '#f3e5c3';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('✕ Step back', b.x + b.w / 2, b.y + 28);
}

// ---- keypad ---------------------------------------------------------------
export function keypadButtons() {
  const buttons = [];
  const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'E'];
  labels.forEach((label, i) => {
    buttons.push({
      id: 'key:' + label,
      label: label === 'C' ? 'Clear' : label === 'E' ? 'Enter' : 'Key ' + label,
      x: 520 + (i % 3) * 86,
      y: 338 + Math.floor(i / 3) * 70,
      w: 74,
      h: 62,
      key: label,
    });
  });
  return buttons;
}

export function drawKeypad(ctx, state, hoverId) {
  dimRoom(ctx);
  panel(ctx, 440, 110, 400, 520, 'Keypad Safe');
  ctx.fillStyle = '#cbbd9d';
  ctx.font = 'italic 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Four digits. She set it to a time she could not forget.', 640, 184);
  // display
  ctx.fillStyle = '#10160f';
  rr(ctx, 520, 210, 240, 66, 10); ctx.fill();
  ctx.strokeStyle = '#3f6b45';
  ctx.lineWidth = 2.4;
  rr(ctx, 520, 210, 240, 66, 10); ctx.stroke();
  ctx.fillStyle = '#9fe8b0';
  ctx.font = 'bold 42px "Courier New", monospace';
  const shown = (state.keypadEntry + '····').slice(0, 4).split('').join(' ');
  ctx.fillText(shown, 640, 257);
  // hint etched under display: the stopped clock
  ctx.fillStyle = '#8d7fa8';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('the grandfather clock stopped at 7:25', 640, 308);
  for (const b of keypadButtons()) {
    const isEnter = b.key === 'E';
    const isClear = b.key === 'C';
    ctx.fillStyle = hoverId === b.id ? '#6b557f' : isEnter ? '#3f6b45' : isClear ? '#71384f' : '#454d5e';
    rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.fill();
    ctx.strokeStyle = '#171a22';
    ctx.lineWidth = 2;
    rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.stroke();
    ctx.fillStyle = '#f3e5c3';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText(isEnter ? '↵' : b.key, b.x + b.w / 2, b.y + 42);
  }
}

// ---- symbol dial ----------------------------------------------------------
export function dialButtons() {
  const buttons = [];
  for (let wheel = 0; wheel < 3; wheel++) {
    const x = 452 + wheel * 142;
    buttons.push({ id: `dial:${wheel}:1`, label: 'Turn wheel up', x, y: 252, w: 110, h: 44, wheel, dir: 1 });
    buttons.push({ id: `dial:${wheel}:-1`, label: 'Turn wheel down', x, y: 452, w: 110, h: 44, wheel, dir: -1 });
  }
  buttons.push({ id: 'lever', label: 'Pull the lever', x: 545, y: 528, w: 190, h: 56 });
  return buttons;
}

export function drawDial(ctx, state, hoverId) {
  dimRoom(ctx);
  panel(ctx, 390, 104, 500, 512, 'The Symbol Dial');
  ctx.fillStyle = '#cbbd9d';
  ctx.font = 'italic 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Three wheels. The room remembers: window, clock, painting.', 640, 178);
  drawPadlock(ctx, 640, 226, state.flags.padlockOpen);
  for (let wheel = 0; wheel < 3; wheel++) {
    const x = 452 + wheel * 142;
    // wheel housing
    ctx.fillStyle = '#171a22';
    rr(ctx, x - 8, 304, 126, 140, 14); ctx.fill();
    ctx.strokeStyle = '#c9a24d';
    ctx.lineWidth = 2.4;
    rr(ctx, x - 8, 304, 126, 140, 14); ctx.stroke();
    const symbol = DIAL_SYMBOLS[state.dial[wheel]];
    drawSymbol(ctx, symbol, x + 55, 368, 62, '#e8c56a');
    ctx.fillStyle = '#f3e5c3';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText(symbol.toUpperCase(), x + 55, 430);
    // faint neighbours above/below, like a real wheel
    const prev = DIAL_SYMBOLS[(state.dial[wheel] + DIAL_SYMBOLS.length - 1) % DIAL_SYMBOLS.length];
    const next = DIAL_SYMBOLS[(state.dial[wheel] + 1) % DIAL_SYMBOLS.length];
    ctx.save();
    rr(ctx, x - 8, 304, 126, 140, 14); ctx.clip();
    ctx.globalAlpha = 0.22;
    drawSymbol(ctx, prev, x + 55, 306, 24, '#e8c56a');
    drawSymbol(ctx, next, x + 55, 442, 24, '#e8c56a');
    ctx.restore();
  }
  for (const b of dialButtons()) {
    const isLever = b.id === 'lever';
    ctx.fillStyle = hoverId === b.id ? '#6b557f' : isLever ? '#7a3b3b' : '#454d5e';
    rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.fill();
    ctx.strokeStyle = '#171a22';
    ctx.lineWidth = 2;
    rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.stroke();
    ctx.fillStyle = '#f3e5c3';
    ctx.font = isLever ? 'bold 21px Georgia, serif' : 'bold 24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(isLever ? 'PULL LEVER' : b.dir > 0 ? '▲' : '▼', b.x + b.w / 2, b.y + (isLever ? 37 : 33));
  }
  // order reminder, engraved
  ctx.fillStyle = '#8d7fa8';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('☾ window   ·   ⚙ clock   ·   ⚿ painting', 640, 606);
}

// ---- note / painting / clock face -----------------------------------------
export function drawNote(ctx) {
  dimRoom(ctx);
  ctx.save();
  ctx.translate(640, 368);
  ctx.rotate(-0.03);
  ctx.fillStyle = '#f3e5c3';
  rr(ctx, -270, -190, 540, 380, 8); ctx.fill();
  ctx.strokeStyle = '#b39b62';
  ctx.lineWidth = 3;
  rr(ctx, -270, -190, 540, 380, 8); ctx.stroke();
  ctx.strokeStyle = 'rgba(138,109,59,0.35)';
  ctx.lineWidth = 1.6;
  for (let y = -110; y < 150; y += 44) {
    ctx.beginPath(); ctx.moveTo(-232, y); ctx.lineTo(232, y); ctx.stroke();
  }
  ctx.fillStyle = '#3a2a18';
  ctx.textAlign = 'center';
  ctx.font = 'italic bold 34px Georgia, serif';
  ctx.fillText('Safe: the hour she stopped,', 0, -78);
  ctx.fillText('then the minute.', 0, -30);
  ctx.font = 'italic 27px Georgia, serif';
  ctx.fillText('And when the clock sings again,', 0, 44);
  ctx.fillText('mind the order the room keeps:', 0, 88);
  ctx.fillText('window, clock, painting.', 0, 132);
  ctx.font = 'italic bold 36px Georgia, serif';
  ctx.fillText('— E.', 168, 168);
  ctx.restore();
}

export function drawPaintingCloseup(ctx) {
  dimRoom(ctx);
  panel(ctx, 400, 104, 480, 512, 'Painting: "The Key"');
  const x = 470, y = 196, w = 340, h = 300;
  ctx.fillStyle = '#6d5222';
  rr(ctx, x - 12, y - 12, w + 24, h + 24, 8); ctx.fill();
  const sea = ctx.createLinearGradient(0, y, 0, y + h);
  sea.addColorStop(0, '#23365e'); sea.addColorStop(0.55, '#31577e'); sea.addColorStop(1, '#16283f');
  ctx.fillStyle = sea;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#f2dfae';
  ctx.beginPath(); ctx.arc(x + 282, y + 58, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0e1a2c';
  ctx.fillRect(x, y + 238, w, 62);
  ctx.fillStyle = '#ffd98a';
  for (let i = 0; i < 12; i++) ctx.fillRect(x + 18 + i * 27, y + 254 + (i % 3) * 13, 8, 10);
  ctx.save();
  ctx.translate(x + 150, y + 140);
  ctx.rotate(-0.5);
  ctx.strokeStyle = '#e8c56a';
  ctx.lineWidth = 17;
  ctx.beginPath(); ctx.arc(-66, 0, 40, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(116, 0); ctx.stroke();
  ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(76, 0); ctx.lineTo(76, 40); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(112, 0); ctx.lineTo(112, 52); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#cbbd9d';
  ctx.font = 'italic 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('A great key over the harbour. Third in her order, perhaps.', 640, 566);
}

export function drawClockCloseup(ctx, state) {
  dimRoom(ctx);
  panel(ctx, 430, 104, 420, 512, 'The Grandfather Clock');
  drawClockFace(ctx, 640, 352, 148, state.flags.clockFixed);
  ctx.fillStyle = '#cbbd9d';
  ctx.font = 'italic 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.flags.clockFixed
    ? 'It ticks again. The compartment below sprang open when it chimed.'
    : 'Stopped at 7:25, the minute she left. The side panel is screwed shut.', 640, 556);
}
