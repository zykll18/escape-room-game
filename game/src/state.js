// state.js — the puzzle chain of The Clockmaker's Study.
// Pure logic, no drawing: every hotspot click and item use funnels through
// act(), which returns what changed so the renderer can answer at once.
// Chain: book -> brass key -> desk drawer (note + screwdriver) ->
// safe keypad 0725 (the stopped clock) -> iron gear -> mend the clock ->
// compartment (final key) -> door padlock + symbol dial -> escape.

export const SAFE_CODE = '0725'; // the grandfather clock stopped at 7:25
export const DIAL_ORDER = ['moon', 'gear', 'key']; // window, clock, painting
export const DIAL_SYMBOLS = ['moon', 'gear', 'key', 'star', 'bell', 'rose'];

export const ITEMS = {
  brassKey: { name: 'Brass key', blurb: 'Warm from the bookshelf. Fits a small lock.' },
  note: { name: 'Torn note', blurb: '"Safe: the hour she stopped, then the minute. — E."' },
  screwdriver: { name: 'Screwdriver', blurb: 'Flat head, well used.' },
  gear: { name: 'Iron gear', blurb: 'Heavy, twelve teeth, one chipped.' },
  finalKey: { name: 'Ornate key', blurb: 'Cold iron, cut like a tiny tower.' },
  oilCan: { name: 'Oil can', blurb: 'A drop left. Enough for one stubborn hinge.' },
};

export function newGame() {
  return {
    screen: 'title', // title | room | escaped
    view: 'room', // room | keypad | dial | note | painting | clockface
    inventory: [],
    selected: null,
    flags: {
      bookKeyTaken: false,
      drawerOpen: false,
      drawerLooted: false,
      safeOpen: false,
      safeLooted: false,
      clockPanelOpen: false,
      clockFixed: false,
      compartmentOpen: false,
      padlockOpen: false,
      dialOpen: false,
      plantOilTaken: false,
      escaped: false,
    },
    keypadEntry: '',
    dial: [3, 4, 5], // indices into DIAL_SYMBOLS: starts star / bell / rose
    message: 'The study door clicks shut behind you. Somewhere, a clock has stopped.',
    hintsUsed: 0,
    hintLevel: 0,
    startedAt: null,
    finishedAt: null,
    clicks: 0,
    shake: 0,
    sparkle: null,
  };
}

function say(state, message) {
  state.message = message;
  return state;
}

function give(state, item) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
}

function take(state, item) {
  state.inventory = state.inventory.filter((i) => i !== item);
  if (state.selected === item) state.selected = null;
}

export function has(state, item) {
  return state.inventory.includes(item);
}

// The next unsolved step, for tiered hints. Each step: [nudge, pointer, answer].
export function currentStep(state) {
  const f = state.flags;
  if (!f.bookKeyTaken) return ['Something in this room is kept where knowledge is kept.',
    'One book spine on the shelf is polished brighter than the rest.',
    'Click the red "Horology" book on the bookshelf — a brass key hides inside.'];
  if (!f.drawerOpen) return ['A small key wants a small lock.',
    'The desk drawer has a brass keyhole.',
    'Select the brass key, then click the desk drawer.'];
  if (!f.drawerLooted) return ['The drawer is open. Take what she left you.',
    'Click the open drawer again.',
    'Click the drawer to take the torn note and the screwdriver.'];
  if (!f.safeOpen) return ['Read the note. Then look at what time it is — forever.',
    'The grandfather clock stopped at 7:25. The safe wants four digits.',
    'Click the safe and enter 0 7 2 5 on the keypad.'];
  if (!f.safeLooted) return ['The safe sighs open.',
    'Click inside the safe.',
    'Take the iron gear from the safe.'];
  if (!f.clockFixed) return ['The clock is missing a heartbeat.',
    'Its side panel is screwed shut; something round belongs inside.',
    'Select the screwdriver and click the clock panel, then select the iron gear and click the clock.'];
  if (!f.compartmentOpen) return ['It chimes! Something below the pendulum clicked.',
    'A compartment under the clock face has sprung open.',
    'Click the open compartment in the clock to take the ornate key.'];
  if (!f.padlockOpen) return ['Two locks guard the door. One is honest iron.',
    'The padlock matches the ornate key.',
    'Select the ornate key and click the door padlock.'];
  if (!f.dialOpen) return ['One lock left: three symbols, remembered in order.',
    'Moon in the window, gear in the clock, key in the painting — left to right.',
    'Click the door dial and set Moon, Gear, Key, then pull the lever.'];
  return ['The way out is open.', 'Click the door.', 'Click the door to escape.'];
}

export function useHint(state) {
  const step = currentStep(state);
  const tier = Math.min(state.hintLevel, 2);
  state.hintsUsed += 1;
  state.hintLevel += 1;
  return say(state, 'Hint: ' + step[tier]);
}

// act(state, hotspotId) -> state. Hotspots are named by the room drawing.
export function act(state, id) {
  if (state.screen !== 'room') return state;
  state.clicks += 1;
  const f = state.flags;
  const sel = state.selected;

  switch (id) {
    case 'book': {
      if (!f.bookKeyTaken) {
        f.bookKeyTaken = true;
        give(state, 'brassKey');
        state.sparkle = 'book';
        return say(state, 'Inside "Horology", hollowed out: a brass key. She always hid things in books.');
      }
      return say(state, 'The hollow book is empty now. Its neighbours lean in, keeping the secret.');
    }
    case 'drawer': {
      if (!f.drawerOpen) {
        if (sel === 'brassKey') {
          f.drawerOpen = true;
          take(state, 'brassKey');
          state.sparkle = 'drawer';
          return say(state, 'The brass key turns with a soft, oiled click. The drawer slides open.');
        }
        state.shake = 6;
        return say(state, 'Locked. A small brass keyhole, polished by use.');
      }
      if (!f.drawerLooted) {
        f.drawerLooted = true;
        give(state, 'note');
        give(state, 'screwdriver');
        state.hintLevel = 0;
        return say(state, 'A torn note and a screwdriver. The note reads: "Safe: the hour she stopped, then the minute. — E."');
      }
      return say(state, 'Pencils, string, a dried inkwell. Nothing else she meant you to find.');
    }
    case 'safe': {
      if (!f.safeOpen) {
        state.view = 'keypad';
        return say(state, 'A keypad safe. Four digits. The clock on the wall stopped at 7:25…');
      }
      if (!f.safeLooted) {
        f.safeLooted = true;
        give(state, 'gear');
        state.hintLevel = 0;
        return say(state, 'Inside, wrapped in oiled cloth: an iron gear, twelve teeth, one chipped.');
      }
      return say(state, 'The safe is empty but for the smell of machine oil.');
    }
    case 'clock': {
      if (!f.clockPanelOpen) {
        if (sel === 'screwdriver') {
          f.clockPanelOpen = true;
          state.sparkle = 'clock';
          return say(state, 'Four screws, and the side panel lifts away. Inside: a gap where a gear should turn.');
        }
        state.view = 'clockface';
        return say(state, 'The grandfather clock stopped at 7:25. Its pendulum hangs like a held breath.');
      }
      if (!f.clockFixed) {
        if (sel === 'gear') {
          f.clockFixed = true;
          f.compartmentOpen = true;
          take(state, 'gear');
          state.sparkle = 'clock';
          state.hintLevel = 0;
          return say(state, 'The gear seats. Tick — tock — CHIME! A compartment springs open below the face.');
        }
        return say(state, 'An empty axle waits for a gear with twelve teeth.');
      }
      if (f.compartmentOpen && !has(state, 'finalKey') && !f.padlockOpen) {
        give(state, 'finalKey');
        state.sparkle = 'clock';
        return say(state, 'In the compartment: an ornate iron key, cold as river water.');
      }
      return say(state, 'Tick, tock. The study breathes again.');
    }
    case 'padlock': {
      if (f.padlockOpen) return say(state, 'The padlock hangs open, defeated and dignified.');
      if (sel === 'finalKey') {
        f.padlockOpen = true;
        take(state, 'finalKey');
        state.sparkle = 'door';
        state.hintLevel = 0;
        return say(state, 'The ornate key turns. One lock down — the symbol dial remains.');
      }
      state.shake = 6;
      return say(state, 'A heavy padlock. It wants an ornate key, not force.');
    }
    case 'dial': {
      if (f.dialOpen) return say(state, 'Moon, gear, key. The dial rests, satisfied.');
      state.view = 'dial';
      return say(state, 'Three symbol wheels. The room remembers an order: window, clock, painting.');
    }
    case 'door': {
      if (f.padlockOpen && f.dialOpen) {
        f.escaped = true;
        state.screen = 'escaped';
        state.finishedAt = Date.now();
        return say(state, 'Dawn, and the street beyond. You are out.');
      }
      state.shake = 6;
      const left = [!f.padlockOpen && 'a padlock', !f.dialOpen && 'a symbol dial'].filter(Boolean).join(' and ');
      return say(state, `The door holds fast: ${left} still guard${left.includes('and') ? '' : 's'} it.`);
    }
    case 'painting': {
      state.view = 'painting';
      return say(state, 'A painting: a great key hanging over a harbour at moonrise. Signed "E."');
    }
    case 'window': {
      return say(state, 'Stained glass: a crescent moon over rooftops. Rain stitches the dark outside.');
    }
    case 'plant': {
      if (!f.plantOilTaken) {
        f.plantOilTaken = true;
        give(state, 'oilCan');
        return say(state, 'Behind the fern: a little oil can. She oiled everything she loved.');
      }
      return say(state, 'The fern is doing its best in the lamplight.');
    }
    case 'lamp': {
      return say(state, 'The lamp hums a warm note. Dust turns slowly in its light.');
    }
    case 'rug': {
      return say(state, 'Under the rug: floorboards, and a chalk arrow pointing at the bookshelf.');
    }
    case 'desk': {
      return say(state, 'Her desk. A stopped pocket watch, letters never sent, a cup gone cold.');
    }
    default:
      return state;
  }
}

export function keypadPress(state, digit) {
  if (state.view !== 'keypad' || state.flags.safeOpen) return state;
  if (digit === 'C') {
    state.keypadEntry = '';
    return say(state, 'Cleared. Four digits, when you are ready.');
  }
  if (digit === 'E') {
    if (state.keypadEntry === SAFE_CODE) {
      state.flags.safeOpen = true;
      state.view = 'room';
      state.keypadEntry = '';
      state.sparkle = 'safe';
      state.hintLevel = 0;
      return say(state, '7:25 — the hour she stopped. The safe sighs open. Click inside it.');
    }
    state.keypadEntry = '';
    state.shake = 8;
    return say(state, 'A flat buzz. Wrong code. The stopped clock knows it.');
  }
  if (/^[0-9]$/.test(digit) && state.keypadEntry.length < 4) {
    state.keypadEntry += digit;
  }
  return state;
}

export function dialTurn(state, wheel, dir) {
  if (state.view !== 'dial' || state.flags.dialOpen) return state;
  const n = DIAL_SYMBOLS.length;
  state.dial[wheel] = (state.dial[wheel] + dir + n) % n;
  return state;
}

export function dialPull(state) {
  if (state.view !== 'dial' || state.flags.dialOpen) return state;
  const shown = state.dial.map((i) => DIAL_SYMBOLS[i]);
  if (shown.join(',') === DIAL_ORDER.join(',')) {
    state.flags.dialOpen = true;
    state.view = 'room';
    state.sparkle = 'door';
    state.hintLevel = 0;
    return say(state, 'Moon — gear — key. The dial lock springs open. Only the door itself remains.');
  }
  state.shake = 8;
  return say(state, 'The lever resists. Wrong order. Window, clock, painting…');
}

export function score(state) {
  if (!state.finishedAt || !state.startedAt) return 0;
  const seconds = Math.max(1, Math.round((state.finishedAt - state.startedAt) / 1000));
  return Math.max(100, 5000 - seconds * 4 - state.hintsUsed * 250 - state.clicks * 2);
}

export function rankFor(points) {
  if (points >= 4200) return 'Master Clockmaker';
  if (points >= 3400) return 'Journeyman of Locks';
  if (points >= 2600) return 'Apprentice, promising';
  if (points >= 1600) return 'Out, eventually';
  return 'Out, by candle-end';
}
