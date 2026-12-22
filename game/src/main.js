// main.js — boot, render loop, mouse + keyboard input.
// All rules live in state.js; this file only routes clicks and keys to it
// and paints what the art modules describe.

import { newGame, act, keypadPress, dialTurn, dialPull, useHint, ITEMS } from './state.js';
import { W, H, HOTSPOTS, drawRoom } from './room-art.js';
import {
  CLOSE_BUTTON, keypadButtons, dialButtons,
  drawKeypad, drawDial, drawNote, drawPaintingCloseup, drawClockCloseup, drawCloseButton,
} from './closeups.js';
import { HINT_BUTTON, NOTE_BUTTON, inventorySlots, drawHud, drawInventory } from './inventory.js';
import { START_BUTTON, AGAIN_BUTTON, drawTitle, drawEscaped } from './screens.js';
import { applyShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

let state = newGame();
let hoverId = null;
let focusIndex = -1;
let sparkleUntil = 0;

const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShot(state, shot);

function fitCanvas() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.width = W;
  canvas.height = H;
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
addEventListener('resize', fitCanvas);
fitCanvas();

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

function hit(buttons, x, y) {
  // later buttons win, so small locks beat the big door behind them
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b;
  }
  return null;
}

function activeButtons() {
  if (state.screen === 'title') return [START_BUTTON];
  if (state.screen === 'escaped') return [AGAIN_BUTTON];
  const buttons = [HINT_BUTTON, NOTE_BUTTON, ...inventorySlots(state)];
  if (state.view === 'room') buttons.push(...HOTSPOTS);
  else {
    buttons.push(CLOSE_BUTTON);
    if (state.view === 'keypad') buttons.push(...keypadButtons());
    if (state.view === 'dial') buttons.push(...dialButtons());
  }
  return buttons;
}

function announce() {
  statusEl.textContent = state.message;
}

function afterAction(before) {
  const f = state.flags;
  if (f.escaped && !before.escaped) sfx.escape();
  else if (f.clockFixed && !before.clockFixed) sfx.chime();
  else if ((f.drawerOpen && !before.drawerOpen) || (f.safeOpen && !before.safeOpen)
    || (f.padlockOpen && !before.padlockOpen) || (f.dialOpen && !before.dialOpen)) sfx.unlock();
  else if (state.inventory.length > before.inventory) sfx.pickup();
  else if (state.shake > 0) sfx.denied();
  else sfx.click();
  if (state.sparkle) sparkleUntil = performance.now() + 1400;
  state.shake = 0;
  announce();
}

function press(button) {
  if (!button) return;
  const before = { ...state.flags, inventory: state.inventory.length };
  const id = button.id;
  if (id === 'start') {
    state.screen = 'room';
    state.startedAt = Date.now();
    state.message = 'The study door clicks shut behind you. Four locks. Read the room.';
    sfx.unlock();
  } else if (id === 'again') {
    state = newGame();
    state.screen = 'room';
    state.startedAt = Date.now();
    sfx.click();
  } else if (id === 'hint') {
    useHint(state);
    sfx.click();
  } else if (id === 'readNote') {
    if (state.inventory.includes('note')) {
      state.view = 'note';
      sfx.click();
    }
  } else if (id === 'close') {
    state.view = 'room';
    sfx.click();
  } else if (id.startsWith('item:')) {
    const item = id.slice(5);
    state.selected = state.selected === item ? null : item;
    state.message = state.selected
      ? `Holding the ${ITEMS[item].name}. ${ITEMS[item].blurb}`
      : 'Hands empty. Click anything that catches your eye.';
    sfx.click();
  } else if (id.startsWith('key:')) {
    keypadPress(state, button.key);
    if (state.flags.safeOpen) afterAction(before);
    else sfx.keypad();
  } else if (id.startsWith('dial:')) {
    dialTurn(state, button.wheel, button.dir);
    sfx.dial();
  } else if (id === 'lever') {
    dialPull(state);
    afterAction(before);
  } else {
    act(state, id);
    afterAction(before);
  }
  announce();
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = toGameCoords(event);
  const button = hit(activeButtons(), x, y);
  hoverId = button ? button.id : null;
  canvas.style.cursor = button ? 'pointer' : 'default';
  canvas.title = button ? button.label : '';
});

canvas.addEventListener('pointerdown', (event) => {
  const { x, y } = toGameCoords(event);
  press(hit(activeButtons(), x, y));
});

addEventListener('keydown', (event) => {
  const key = event.key;
  if (state.screen === 'title' && (key === 'Enter' || key === ' ')) {
    press(START_BUTTON);
    return;
  }
  if (state.screen === 'escaped' && (key === 'Enter' || key === ' ')) {
    press(AGAIN_BUTTON);
    return;
  }
  if (key === 'Escape') {
    if (state.view !== 'room') { state.view = 'room'; sfx.click(); }
    else if (state.selected) state.selected = null;
    return;
  }
  if (key === 'h' || key === 'H') { press(HINT_BUTTON); return; }
  if (state.view === 'keypad') {
    if (/^[0-9]$/.test(key)) { keypadPress(state, key); sfx.keypad(); announce(); }
    else if (key === 'Enter') press({ id: 'key:E', key: 'E' });
    else if (key === 'Backspace' || key === 'c' || key === 'C') { keypadPress(state, 'C'); announce(); }
    return;
  }
  if (state.view === 'dial') {
    if (key === 'Enter') press({ id: 'lever' });
    return;
  }
  if (/^[1-6]$/.test(key)) {
    const slot = inventorySlots(state)[Number(key) - 1];
    if (slot) press(slot);
    return;
  }
  if (key === 'Tab') {
    event.preventDefault();
    const buttons = activeButtons();
    focusIndex = (focusIndex + (event.shiftKey ? -1 : 1) + buttons.length) % buttons.length;
    hoverId = buttons[focusIndex].id;
    statusEl.textContent = buttons[focusIndex].label;
    return;
  }
  if (key === 'Enter' && focusIndex >= 0) {
    press(activeButtons()[focusIndex]);
  }
});

function frame(now) {
  ctx.save();
  if (state.shake > 0) {
    ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  }
  if (state.screen === 'title') {
    drawTitle(ctx, now, hoverId);
  } else if (state.screen === 'escaped') {
    drawEscaped(ctx, state, hoverId);
  } else {
    drawRoom(ctx, state, now, state.view === 'room' ? hoverId : null);
    if (state.view === 'keypad') drawKeypad(ctx, state, hoverId);
    else if (state.view === 'dial') drawDial(ctx, state, hoverId);
    else if (state.view === 'note') drawNote(ctx);
    else if (state.view === 'painting') drawPaintingCloseup(ctx);
    else if (state.view === 'clockface') drawClockCloseup(ctx, state);
    if (state.view !== 'room') drawCloseButton(ctx, hoverId === 'close');
    drawHud(ctx, state, Date.now(), hoverId);
    drawInventory(ctx, state, hoverId);
  }
  ctx.restore();
  if (state.sparkle && now > sparkleUntil) state.sparkle = null;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
announce();
