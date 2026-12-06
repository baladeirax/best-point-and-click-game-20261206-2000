// Mouse and keyboard input: hover names a hotspot, a click uses it, Tab and
// the arrow keys cycle the focus, Enter or Space uses the focused hotspot,
// 1 and 2 pick satchel items, R restarts after the win. Coordinates are
// scaled from the displayed canvas back to the 1280x480 scene.
import { HOTSPOT_ORDER, SCREEN_TITLE, SCREEN_WIN } from './config.js';
import { HOTSPOTS } from './world.js';

export const ACTION_CONFIRM = 'confirm';

export function createInput(canvas, world, hooks) {
  const state = world.state;
  const mouse = { x: 0, y: 0, inside: false };
  let downAt = null;

  function toScene(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 480,
    };
  }

  function satchelAt(x, y) {
    if (y < 428 || y > 472) return -1;
    if (x >= 16 && x <= 74) return 0;
    if (x >= 82 && x <= 140) return 1;
    return -1;
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toScene(event);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.inside = true;
    const spot = world.hotspotAt(p.x, p.y);
    const next = spot ? spot.id : null;
    if (next !== state.hovered) {
      state.hovered = next;
      canvas.style.cursor = next || satchelAt(p.x, p.y) >= 0 ? 'pointer' : 'default';
    }
  });

  canvas.addEventListener('mouseleave', () => {
    mouse.inside = false;
    state.hovered = null;
  });

  canvas.addEventListener('mousedown', (event) => {
    downAt = toScene(event);
  });

  canvas.addEventListener('mouseup', (event) => {
    if (!downAt) return;
    const p = toScene(event);
    downAt = null;
    if (state.screen === SCREEN_TITLE) {
      hooks.begin();
      return;
    }
    if (state.screen === SCREEN_WIN) {
      hooks.restart();
      return;
    }
    const slot = satchelAt(p.x, p.y);
    if (slot >= 0) {
      const item = state.inventory[slot];
      if (item) {
        hooks.select(item);
        hooks.announce(item === 'oil-can' ? 'Oil can in hand.' : item === 'brass-key' ? 'Brass key in hand.' : 'Storm lantern in hand.');
      }
      return;
    }
    const spot = world.hotspotAt(p.x, p.y);
    if (spot) hooks.use(spot.id);
    else hooks.announce('Only the wind answers.');
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Tab' || event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      if (state.screen !== 'play') return;
      const dir = event.key === 'ArrowLeft' ? -1 : 1;
      state.focused = (state.focused + dir + HOTSPOT_ORDER.length) % HOTSPOT_ORDER.length;
      const spot = HOTSPOTS[state.focused];
      state.hovered = spot.id;
      hooks.announce(`${spot.label}, ${spot.hint}.`);
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (state.screen === SCREEN_TITLE) {
        hooks.begin();
        return;
      }
      if (state.screen === SCREEN_WIN) {
        hooks.restart();
        return;
      }
      hooks.use(HOTSPOT_ORDER[state.focused]);
      return;
    }
    if (event.key === '1' || event.key === '2') {
      const item = state.inventory[Number(event.key) - 1];
      if (item) hooks.select(item);
      return;
    }
    if (event.key === 'Escape') {
      state.selected = null;
      state.hovered = null;
      return;
    }
    if ((event.key === 'r' || event.key === 'R') && state.screen === SCREEN_WIN) {
      hooks.restart();
    }
  });

  return { mouse };
}
