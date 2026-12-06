// Boot and the one loop for The Keeper's Lantern: input is read every frame,
// the world advances in fixed 1/60 s steps, and the renderer paints what is
// there. The game moves between three screens: title, play and win.
//
// ?seed=N fixes the scattered scene details. ?shot=start|play|lantern|end
// (with &seed=N) stages that scene instead of running the loop, paints it
// twice and sets window.__shotReady for a screenshot.
import { STEP, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './config.js';
import { createRandom, scatter } from './random.js';
import { createWorld, EVENT_LIGHT, EVENT_PICKUP, EVENT_UNLOCK, EVENT_WIN } from './world.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 1;

const random = createRandom(seed);
const scene = {
  stars: scatter(random, 0, 8, 1280, 120, 70),
  gulls: scatter(random, 0, 40, 1280, 90, 5),
  tufts: scatter(random, 0, 0, 1280, 1, 90),
  rocks: scatter(random, 0, 0, 1280, 1, 26),
};

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
const renderer = createRenderer(canvas, scene);
const audio = createAudio();

function announce(message) {
  status.textContent = message;
}

function playSound(events) {
  if (events & EVENT_WIN) audio.win();
  else if (events & EVENT_LIGHT) audio.light();
  else if (events & EVENT_UNLOCK) audio.unlock();
  else if (events & EVENT_PICKUP) audio.pickup();
  else if (events) audio.click();
}

const hooks = {
  begin() {
    world.state.screen = SCREEN_PLAY;
    audio.click();
    announce('Playing. Click what glows.');
  },
  restart() {
    world.reset();
    world.state.screen = SCREEN_PLAY;
    announce('A new night. The lamp is dark again.');
  },
  use(id) {
    const events = world.useHotspot(id);
    playSound(events);
    announce(world.state.dialogue.text);
  },
  select(item) {
    world.selectItem(item);
    audio.click();
  },
  announce(message) {
    announce(message);
  },
};

function runShot(name) {
  const staged = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, staged.screen, null);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, world, hooks);
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let last = performance.now();

  function frame(now) {
    const elapsed = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    accumulator += elapsed;
    while (accumulator >= STEP) {
      world.step(STEP);
      accumulator -= STEP;
    }
    screen = world.state.screen;
    renderer.draw(world.state, screen, input.mouse.inside ? input.mouse : null);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
