// inventory.js — the top HUD (title, timer, locks, hint) and the bottom
// inventory bar with item icons, selection and the message line.

import { rr, drawSymbol } from './room-art.js';
import { ITEMS } from './state.js';

export const HINT_BUTTON = { id: 'hint', label: 'Ask for a hint (H)', x: 1112, y: 9, w: 152, h: 38 };
export const NOTE_BUTTON = { id: 'readNote', label: 'Read the note', x: 946, y: 9, w: 152, h: 38 };

export function formatTime(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export function locksLeft(state) {
  const f = state.flags;
  return [!f.drawerOpen, !f.safeOpen, !f.padlockOpen, !f.dialOpen].filter(Boolean).length;
}

export function drawHud(ctx, state, now, hoverId) {
  ctx.fillStyle = '#171022';
  ctx.fillRect(0, 0, 1280, 56);
  ctx.fillStyle = '#c9a24d';
  ctx.fillRect(0, 54, 1280, 2);
  ctx.fillStyle = '#f3e5c3';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText("THE CLOCKMAKER'S STUDY", 22, 37);
  ctx.fillStyle = '#cbbd9d';
  ctx.font = '17px Georgia, serif';
  const elapsed = state.startedAt ? formatTime((state.finishedAt ?? now) - state.startedAt) : '00:00';
  ctx.fillText(`⏱ ${elapsed}`, 430, 36);
  const left = locksLeft(state);
  ctx.fillText(left === 0 ? '🔓 every lock is open' : `🔒 ${left} lock${left === 1 ? '' : 's'} still shut`, 560, 36);
  ctx.fillText(`hints ${state.hintsUsed}`, 800, 36);
  for (const b of [NOTE_BUTTON, HINT_BUTTON]) {
    const disabled = b.id === 'readNote' && !state.inventory.includes('note');
    ctx.fillStyle = disabled ? '#241a2e' : hoverId === b.id ? '#5a4470' : '#3a2d42';
    rr(ctx, b.x, b.y, b.w, b.h, 9); ctx.fill();
    ctx.strokeStyle = disabled ? '#4a3d55' : '#c9a24d';
    ctx.lineWidth = 2;
    rr(ctx, b.x, b.y, b.w, b.h, 9); ctx.stroke();
    ctx.fillStyle = disabled ? '#6d5f7d' : '#f3e5c3';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.id === 'hint' ? '💡 Hint (H)' : '✉ Read note', b.x + b.w / 2, b.y + 25);
  }
}

export function inventorySlots(state) {
  return state.inventory.map((item, i) => ({
    id: 'item:' + item,
    label: ITEMS[item].name,
    item,
    x: 196 + i * 108,
    y: 728,
    w: 96,
    h: 62,
  }));
}

export function drawInventory(ctx, state, hoverId) {
  // message line
  ctx.fillStyle = '#1d1428';
  ctx.fillRect(0, 680, 1280, 44);
  ctx.fillStyle = '#f3e5c3';
  ctx.font = 'italic 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.message, 640, 709, 1240);
  // bar
  ctx.fillStyle = '#171022';
  ctx.fillRect(0, 724, 1280, 76);
  ctx.fillStyle = '#c9a24d';
  ctx.fillRect(0, 724, 1280, 2);
  ctx.fillStyle = '#cbbd9d';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 22, 750);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#8d7fa8';
  ctx.fillText(state.selected ? 'now click where to use it' : 'click an item to hold it', 22, 772);
  if (state.inventory.length === 0) {
    ctx.fillStyle = '#6d5f7d';
    ctx.font = 'italic 17px Georgia, serif';
    ctx.fillText('— empty pockets. The room is keeping everything, for now. —', 210, 766);
  }
  for (const slot of inventorySlots(state)) {
    const selected = state.selected === slot.item;
    ctx.fillStyle = selected ? '#5a4470' : hoverId === slot.id ? '#3a2d42' : '#241a2e';
    rr(ctx, slot.x, slot.y, slot.w, slot.h, 10); ctx.fill();
    ctx.strokeStyle = selected ? '#ffd98a' : '#6d5a8a';
    ctx.lineWidth = selected ? 3 : 2;
    rr(ctx, slot.x, slot.y, slot.w, slot.h, 10); ctx.stroke();
    drawItemIcon(ctx, slot.item, slot.x + slot.w / 2, slot.y + 24);
    ctx.fillStyle = '#f3e5c3';
    ctx.font = 'bold 12.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEMS[slot.item].name, slot.x + slot.w / 2, slot.y + 55);
  }
}

export function drawItemIcon(ctx, item, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (item === 'brassKey' || item === 'finalKey') {
    const color = item === 'brassKey' ? '#e8c56a' : '#cfd6e4';
    ctx.strokeStyle = color;
    ctx.lineWidth = 4.4;
    ctx.beginPath(); ctx.arc(-14, 0, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(24, 0); ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(14, 10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(23, 0); ctx.lineTo(23, 13); ctx.stroke();
  } else if (item === 'note') {
    ctx.rotate(-0.08);
    ctx.fillStyle = '#f3e5c3';
    rr(ctx, -20, -15, 40, 30, 3); ctx.fill();
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 2;
    rr(ctx, -20, -15, 40, 30, 3); ctx.stroke();
    ctx.strokeStyle = '#5a4470';
    ctx.beginPath(); ctx.moveTo(-14, -6); ctx.lineTo(14, -6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-14, 2); ctx.lineTo(10, 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-14, 10); ctx.lineTo(6, 10); ctx.stroke();
  } else if (item === 'screwdriver') {
    ctx.rotate(-0.7);
    ctx.fillStyle = '#a52a2a';
    rr(ctx, -24, -6, 22, 12, 6); ctx.fill();
    ctx.fillStyle = '#b9c0cc';
    ctx.fillRect(-2, -2.4, 26, 4.8);
    ctx.beginPath();
    ctx.moveTo(24, -4); ctx.lineTo(31, 0); ctx.lineTo(24, 4);
    ctx.closePath(); ctx.fill();
  } else if (item === 'gear') {
    drawSymbol(ctx, 'gear', 0, 0, 34, '#c9a24d');
  } else if (item === 'oilCan') {
    ctx.fillStyle = '#37555a';
    rr(ctx, -13, -8, 26, 24, 5); ctx.fill();
    ctx.strokeStyle = '#b9c0cc';
    ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(6, -8); ctx.lineTo(20, -20); ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.arc(22, -14, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
