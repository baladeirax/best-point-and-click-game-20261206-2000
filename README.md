# The Keeper's Lantern

[![make.fun bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/baladeirax/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/baladeirax/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

An original point-and-click adventure for the [make.fun "Make the best point and click game" bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000) ($100, 50 places paid).

## The game

Dusk over Marrow Bay. Mara, the lighthouse keeper, has one night to light the great lamp before the mail ship rounds the point — but the storm lantern's wick is dry, the lamp-room key hangs by the cottage door, and the tower stairs are dark as a well.

- **One painted scene**: a cliff-top at sunset — cottage, crate, keeper, and lighthouse, all drawn in code on a canvas. No images, no network.
- **Four hotspots that look usable**: the storm lantern, the oil can, the brass key, and the lighthouse door. Hovering one names it; Tab cycles; Enter uses.
- **A dialogue line** from Mara in the bar under the scene, narrating every step.
- **An inventory strip with two objects**: the oil can and the brass key (the lit lantern takes the oil's place once the wick catches).
- **A three-step puzzle**: oil the lantern, take the key, unlock the door and light the great lamp. Wrong order gets a hint, not a dead end.
- **Keyboard + mouse**: click hotspots, click satchel items to pick them up, `1`/`2` select, `Tab`/`←`/`→` cycle, `Enter`/`Space` use, `Esc` puts an item away, `R` plays again after the win.
- **Sound**: tiny synthesised chimes (click, pickup, lamp, door, win) via WebAudio — no audio files.

## Play it

```sh
node serve.ts            # serves game/ on http://localhost:8080
```

Open http://localhost:8080 in a desktop browser. No build step, no network request: `game/index.html` and its ES modules under `game/src/` are the whole game.

Screenshots are staged from the game itself: `?shot=start|play|lantern|end&seed=1`.

## Entry

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored `vendor/makefun-game.ts` library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Grade it locally with the kit CLI:

```sh
node kit/cli/makefun.mjs grade-local --kit kit --bot . --driver process
```

## Files

- `main.ts` — the entry program
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `game/index.html` — the playable page
- `game/src/` — `main.js` (boot/loop), `world.js` (state + puzzle), `render.js` (the painted scene), `input.js`, `audio.js`, `shots.js` (screenshot staging), `config.js`, `random.js`
- `screenshots/` — four real renders of the game's own code (start, play, lantern lit, win)
- `shots.json` — the shot list behind the screenshots
- `serve.ts` — a tiny static server for local play-testing

## License

MIT — see [LICENSE](LICENSE).
