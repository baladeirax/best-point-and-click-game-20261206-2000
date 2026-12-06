// The world of The Keeper's Lantern: one painted cliff-top scene, four
// hotspots, a two-slot inventory and a three-step puzzle — oil the storm
// lantern, take the lamp-room key, light the great lamp before the mail ship
// reaches the rocks. All state changes are explicit and deterministic.
import {
  HOT_DOOR, HOT_KEY, HOT_LANTERN, HOT_OIL, HOTSPOT_ORDER,
  ITEM_KEY, ITEM_LANTERN, ITEM_OIL,
  SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, WIN_LINE,
} from './config.js';

export const EVENT_NONE = 0;
export const EVENT_PICKUP = 1 << 0;
export const EVENT_LIGHT = 1 << 1;
export const EVENT_UNLOCK = 1 << 2;
export const EVENT_WIN = 1 << 3;
export const EVENT_TALK = 1 << 4;

/** Where each hotspot lives on the 1280x480 scene, with its name and hint. */
export const HOTSPOTS = [
  {
    id: HOT_LANTERN, label: 'Storm lantern', hint: 'hanging by the cottage door',
    x: 138, y: 196, w: 64, h: 86,
  },
  {
    id: HOT_OIL, label: 'Oil can', hint: 'on the crate by the path',
    x: 416, y: 320, w: 76, h: 58,
  },
  {
    id: HOT_KEY, label: 'Brass key', hint: 'on its hook by the door',
    x: 262, y: 232, w: 38, h: 58,
  },
  {
    id: HOT_DOOR, label: 'Lighthouse door', hint: 'locked, iron-bound oak',
    x: 1000, y: 292, w: 98, h: 104,
  },
];

export function createWorld() {
  const state = freshState();
  return {
    state,
    reset() {
      Object.assign(state, freshState());
    },
    /** Advance the clock only; the puzzle itself never moves on its own. */
    step(dt) {
      state.time += dt;
      if (state.screen === SCREEN_WIN) {
        state.beam += dt * 0.9;
      }
    },
    /** Use the hotspot under the cursor (or the keyboard focus). */
    useHotspot(id) {
      return useHotspot(state, id);
    },
    /** Click an inventory slot: select the item, or click again to put it away. */
    selectItem(item) {
      if (state.inventory.includes(item)) {
        state.selected = state.selected === item ? null : item;
        return EVENT_TALK;
      }
      return EVENT_NONE;
    },
    /** The hotspot at canvas point (x, y), or null. */
    hotspotAt(x, y) {
      for (const spot of HOTSPOTS) {
        if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) return spot;
      }
      return null;
    },
  };
}

function freshState() {
  return {
    screen: SCREEN_TITLE,
    time: 0,
    beam: 0,
    inventory: [],
    selected: null,
    oilTaken: false,
    keyTaken: false,
    lanternLit: false,
    doorOpen: false,
    lampLit: false,
    dialogue: { speaker: 'Mara', text: 'A storm is coming over Marrow Bay — and the great lamp is dark.' },
    hovered: null,
    focused: 0,
  };
}

function say(state, text) {
  state.dialogue = { speaker: 'Mara', text };
}

function take(state, item) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
}

function useHotspot(state, id) {
  if (state.screen === SCREEN_WIN) return EVENT_NONE;
  state.screen = SCREEN_PLAY;
  switch (id) {
    case HOT_LANTERN: {
      if (state.lanternLit) {
        say(state, 'The lantern burns steady and gold. It will guide me up the tower stairs.');
        return EVENT_TALK;
      }
      if (state.selected === ITEM_OIL || state.inventory.includes(ITEM_OIL)) {
        state.inventory = state.inventory.filter((item) => item !== ITEM_OIL);
        state.selected = null;
        state.lanternLit = true;
        take(state, ITEM_LANTERN);
        say(state, 'There — the wick catches! Now the great lamp above, before the ship rounds the point.');
        return EVENT_LIGHT;
      }
      if (!state.oilTaken) {
        say(state, 'The storm lamp’s wick is dry as bone. It needs oil — there is a can on the crate by the path.');
        return EVENT_TALK;
      }
      say(state, 'The lamp needs its oil. Pick the oil can from my satchel, then touch the lamp.');
      return EVENT_TALK;
    }
    case HOT_OIL: {
      if (state.oilTaken) {
        say(state, 'Only splinters and rope left on the crate now.');
        return EVENT_TALK;
      }
      state.oilTaken = true;
      take(state, ITEM_OIL);
      say(state, 'Oil, good and thick. The lamp will drink well tonight.');
      return EVENT_PICKUP;
    }
    case HOT_KEY: {
      if (state.keyTaken) {
        say(state, 'The hook hangs bare. The key is safe in my pocket.');
        return EVENT_TALK;
      }
      state.keyTaken = true;
      take(state, ITEM_KEY);
      say(state, 'The lamp-room key. Cold as the sea, and heavier than it looks.');
      return EVENT_PICKUP;
    }
    case HOT_DOOR: {
      if (!state.keyTaken) {
        say(state, 'Locked fast. The key hangs on its hook by the cottage door.');
        return EVENT_TALK;
      }
      if (!state.lanternLit) {
        say(state, 'Dark as a well in there, and the stairs are steep. I need my lantern lit before I climb.');
        return EVENT_TALK;
      }
      state.doorOpen = true;
      state.lampLit = true;
      state.screen = SCREEN_WIN;
      state.inventory = state.inventory.filter((item) => item !== ITEM_KEY);
      state.selected = null;
      say(state, WIN_LINE);
      return EVENT_UNLOCK | EVENT_WIN;
    }
    default:
      return EVENT_NONE;
  }
}

export { HOTSPOT_ORDER };
