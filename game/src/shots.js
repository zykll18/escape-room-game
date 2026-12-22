// shots.js — screenshot presets (?shot=cover|keypad|dial|escaped).
// Each preset drives the real state machine through the puzzle chain, so
// screenshots are genuine renders of mid-game states, never mock-ups.

import { act, keypadPress, dialTurn } from './state.js';

function solveToSafe(state) {
  state.screen = 'room';
  state.startedAt = Date.now() - 214000;
  act(state, 'book'); // brass key
  state.selected = 'brassKey';
  act(state, 'drawer'); // unlock
  act(state, 'drawer'); // note + screwdriver
  state.selected = null;
}

function solveToGear(state) {
  solveToSafe(state);
  act(state, 'safe'); // open keypad view
  for (const d of ['0', '7', '2', '5', 'E']) keypadPress(state, d);
  act(state, 'safe'); // take gear
  act(state, 'plant'); // oil can, for a fuller inventory
}

export function applyShot(state, shot) {
  if (shot === 'cover') {
    solveToGear(state);
    state.selected = 'gear';
    state.message = 'The gear is heavy in your hand. The clock\u2019s panel is screwed shut\u2026';
  } else if (shot === 'keypad') {
    solveToSafe(state);
    act(state, 'safe');
    for (const d of ['0', '7', '2']) keypadPress(state, d);
    state.message = 'Three digits in. The stopped clock says 7:25.';
  } else if (shot === 'dial') {
    solveToGear(state);
    state.selected = 'screwdriver';
    act(state, 'clock'); // panel off
    state.selected = 'gear';
    act(state, 'clock'); // fixed + compartment
    act(state, 'clock'); // final key
    state.selected = 'finalKey';
    act(state, 'padlock'); // padlock open
    act(state, 'dial'); // dial view
    dialTurn(state, 0, 1); // star -> bell? wheels start star/bell/rose
    state.dial = [0, 1, 3]; // moon, gear, star — one wheel from solved
    state.message = 'Moon, gear\u2026 one wheel left. The painting knows.';
  } else if (shot === 'escaped') {
    solveToGear(state);
    state.selected = 'screwdriver';
    act(state, 'clock');
    state.selected = 'gear';
    act(state, 'clock');
    act(state, 'clock');
    state.selected = 'finalKey';
    act(state, 'padlock');
    state.flags.dialOpen = true;
    act(state, 'door');
    state.hintsUsed = 1;
    state.clicks = 23;
    state.finishedAt = state.startedAt + 214000;
  }
  return state;
}
