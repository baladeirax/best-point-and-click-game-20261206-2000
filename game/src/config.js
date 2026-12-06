// Shared constants for The Keeper's Lantern: canvas size, hotspot ids and the
// fixed-step clock. Nothing here reads the wall clock for game state, so a
// staged screenshot is the same frame every time it is taken.
export const VIEW = { width: 1280, height: 480 };
export const STEP = 1 / 60;
export const BEST_KEY = 'keepers-lantern-best';

// Hotspot ids, in the order Tab cycles through them.
export const HOT_LANTERN = 'lantern';
export const HOT_OIL = 'oil';
export const HOT_KEY = 'key';
export const HOT_DOOR = 'door';

export const HOTSPOT_ORDER = [HOT_LANTERN, HOT_OIL, HOT_KEY, HOT_DOOR];

// Inventory item ids.
export const ITEM_OIL = 'oil-can';
export const ITEM_KEY = 'brass-key';
export const ITEM_LANTERN = 'lantern-lit';

// Screens the game moves between.
export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

// The dialogue line the keeper speaks when the great lamp is lit.
export const WIN_LINE = 'The light is lit — the mail ship will find the bay tonight.';
