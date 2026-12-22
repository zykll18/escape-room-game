// screens.js — the title screen (story + how to play) and the escaped
// screen (time, hints, score, rank). The room itself is room-art.js.

import { rr, drawSymbol } from './room-art.js';
import { formatTime } from './inventory.js';
import { score, rankFor } from './state.js';

export const START_BUTTON = { id: 'start', label: 'Enter the study', x: 490, y: 596, w: 300, h: 64 };
export const AGAIN_BUTTON = { id: 'again', label: 'Play again', x: 490, y: 600, w: 300, h: 60 };

function button(ctx, b, text, hover) {
  ctx.fillStyle = hover ? '#7a5a8a' : '#5a4470';
  rr(ctx, b.x, b.y, b.w, b.h, 14); ctx.fill();
  ctx.strokeStyle = '#ffd98a';
  ctx.lineWidth = 2.6;
  rr(ctx, b.x, b.y, b.w, b.h, 14); ctx.stroke();
  ctx.fillStyle = '#fff6dd';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, b.x + b.w / 2, b.y + b.h / 2 + 9);
}

export function drawTitle(ctx, t, hoverId) {
  const bg = ctx.createLinearGradient(0, 0, 0, 800);
  bg.addColorStop(0, '#1d1428');
  bg.addColorStop(0.6, '#2c2136');
  bg.addColorStop(1, '#171022');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1280, 800);
  // moon + stars
  ctx.fillStyle = 'rgba(255,255,240,0.8)';
  for (let i = 0; i < 90; i++) ctx.fillRect((i * 149) % 1280, (i * 83) % 420, 2, 2);
  ctx.fillStyle = '#f6e7b8';
  ctx.beginPath(); ctx.arc(1090, 118, 52, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#241a30';
  ctx.beginPath(); ctx.arc(1118, 100, 46, 0, Math.PI * 2); ctx.fill();
  // three symbols of the dial, watching
  drawSymbol(ctx, 'moon', 470, 168, 44, '#e8c56a');
  drawSymbol(ctx, 'gear', 640, 168, 44, '#e8c56a');
  drawSymbol(ctx, 'key', 810, 168, 44, '#e8c56a');
  ctx.fillStyle = '#f3e5c3';
  ctx.textAlign = 'center';
  ctx.font = 'bold 76px Georgia, serif';
  ctx.fillText("The Clockmaker's Study", 640, 292);
  ctx.fillStyle = '#c9a24d';
  ctx.fillRect(440, 316, 400, 3);
  ctx.fillStyle = '#e8dcc0';
  ctx.font = 'italic 23px Georgia, serif';
  const story = [
    'Elin the clockmaker vanished at 7:25, and her study locked itself behind you.',
    'Four locks guard the way out: a drawer, a keypad safe, a padlock, a symbol dial.',
    'Everything you need is hidden in plain sight — if you read the room in her order.',
  ];
  story.forEach((line, i) => ctx.fillText(line, 640, 368 + i * 36));
  ctx.fillStyle = '#a793c2';
  ctx.font = '19px Georgia, serif';
  ctx.fillText('Click to examine · click an inventory item to hold it, then click where to use it', 640, 508);
  ctx.fillText('Keyboard: Tab + Enter to explore · 1–6 select items · H hint · Esc step back', 640, 540);
  button(ctx, START_BUTTON, '🗝  Enter the study', hoverId === 'start');
  ctx.fillStyle = '#6d5f7d';
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillText('a one-room escape · hints cost points · the clock is ticking (hers stopped)', 640, 706);
  void t;
}

export function drawEscaped(ctx, state, hoverId) {
  const bg = ctx.createLinearGradient(0, 0, 0, 800);
  bg.addColorStop(0, '#2c3a5e');
  bg.addColorStop(0.55, '#7a5a6b');
  bg.addColorStop(1, '#e8a56b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1280, 800);
  // dawn sun + rooftops
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath(); ctx.arc(640, 560, 110, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,233,176,0.35)';
  ctx.beginPath(); ctx.arc(640, 560, 170, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#241a30';
  ctx.beginPath();
  ctx.moveTo(0, 800); ctx.lineTo(0, 640); ctx.lineTo(180, 580); ctx.lineTo(360, 640);
  ctx.lineTo(520, 596); ctx.lineTo(720, 648); ctx.lineTo(920, 588); ctx.lineTo(1100, 642);
  ctx.lineTo(1280, 600); ctx.lineTo(1280, 800);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  for (let i = 0; i < 16; i++) ctx.fillRect(60 + i * 76, 668 + (i % 4) * 22, 10, 13);
  // open door silhouette centre
  ctx.fillStyle = '#171022';
  rr(ctx, 566, 300, 148, 268, 8); ctx.fill();
  ctx.fillStyle = '#fff3cf';
  rr(ctx, 580, 314, 120, 254, 6); ctx.fill();
  ctx.fillStyle = '#171022';
  ctx.beginPath(); ctx.arc(640, 420, 26, 0, Math.PI * 2); ctx.fill();
  rr(ctx, 612, 446, 56, 122, 20); ctx.fill();
  ctx.fillStyle = '#fff6dd';
  ctx.textAlign = 'center';
  ctx.font = 'bold 72px Georgia, serif';
  ctx.fillText('You Escaped!', 640, 150);
  const points = score(state);
  const elapsed = state.finishedAt && state.startedAt ? formatTime(state.finishedAt - state.startedAt) : '--:--';
  ctx.font = '24px Georgia, serif';
  ctx.fillText(`Time ${elapsed}   ·   Hints ${state.hintsUsed}   ·   Clicks ${state.clicks}`, 640, 206);
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText(`${points.toLocaleString('en-US')} points — ${rankFor(points)}`, 640, 254);
  ctx.fillStyle = '#f3e5c3';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('Behind you, the clock ticks on. Somewhere, Elin is smiling.', 640, 292);
  button(ctx, AGAIN_BUTTON, '↻  Play again', hoverId === 'again');
}
