// The screenshot scenes behind ?shot=start|play|lantern|end. A point-and-click
// game has no autopilot to run: each scene sets the puzzle state directly to
// a moment a real player reaches, then paints it — so every screenshot is a
// frame of the game itself, and the same seed always gives the same frame.
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './config.js';
import { EVENT_LIGHT, EVENT_PICKUP, EVENT_WIN } from './world.js';

/**
 * Set `world` to the named scene (start, play, lantern or end; any other name
 * is start) and return the screen to draw over it.
 */
export function stageShot(name, world) {
  const state = world.state;
  world.reset();
  state.time = 6.5;
  if (name === 'play') {
    // Mid-game: the oil can and the key are in the satchel, Mara has just
    // spoken about the dry wick, and the lantern hotspot is in focus.
    world.useHotspot('oil');
    world.useHotspot('key');
    state.screen = SCREEN_PLAY;
    state.focused = 0;
    state.hovered = 'lantern';
    state.dialogue = {
      speaker: 'Mara',
      text: 'The storm lamp’s wick is dry as bone. It needs oil — there is a can on the crate by the path.',
    };
    return { screen: SCREEN_PLAY };
  }
  if (name === 'lantern') {
    // The lantern lit: oil spent, the lit lantern rides in the satchel, and
    // the lighthouse door is the next step.
    world.useHotspot('oil');
    world.useHotspot('key');
    world.useHotspot('lantern');
    state.screen = SCREEN_PLAY;
    state.focused = 3;
    state.hovered = 'door';
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    // The win: the lamp is lit, the beam sweeps, Mara has spoken the last line.
    world.useHotspot('oil');
    world.useHotspot('key');
    world.useHotspot('lantern');
    const events = world.useHotspot('door');
    state.screen = SCREEN_WIN;
    state.beam = 0.6;
    state.time = 6.5;
    return { screen: SCREEN_WIN, events };
  }
  // Start: the title over the fresh scene, Mara's opening line in the bar.
  state.screen = SCREEN_TITLE;
  state.time = 2.5;
  return { screen: SCREEN_TITLE };
}

export { EVENT_LIGHT, EVENT_PICKUP, EVENT_WIN };
