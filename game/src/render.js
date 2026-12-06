// The painter: one dusk cliff-top scene, drawn fresh every frame from the
// world state — sky, sea, cottage, lighthouse, Mara the keeper, the
// hotspots, the inventory strip and the dialogue bar. No images, no network:
// every brush stroke is code, so a screenshot is always a render of the game.
import { VIEW, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, ITEM_KEY, ITEM_OIL, ITEM_LANTERN } from './config.js';
import { HOTSPOTS } from './world.js';

const GOLD = '#e8b34c';
const INK = '#141a2b';

export function createRenderer(canvas, scene) {
  const ctx = canvas.getContext('2d');
  const { stars, gulls, tufts, rocks } = scene;

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawSky(t) {
    const sky = ctx.createLinearGradient(0, 0, 0, 220);
    sky.addColorStop(0, '#1b2340');
    sky.addColorStop(0.55, '#4a3a5e');
    sky.addColorStop(0.85, '#c97e42');
    sky.addColorStop(1, '#e8a34c');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIEW.width, 220);
    // Stars, fading in where the sky is still dark.
    ctx.fillStyle = '#f5edd6';
    for (const s of stars) {
      ctx.globalAlpha = 0.25 + 0.55 * s.r;
      ctx.fillRect(s.x, s.y, 2, 2);
    }
    ctx.globalAlpha = 1;
    // Low sun, half-drowned in the haze.
    const sun = ctx.createRadialGradient(950, 185, 4, 950, 185, 90);
    sun.addColorStop(0, 'rgba(255, 214, 130, 0.95)');
    sun.addColorStop(0.4, 'rgba(240, 160, 70, 0.55)');
    sun.addColorStop(1, 'rgba(240, 160, 70, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(850, 85, 200, 200);
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(950, 185, 26, 0, Math.PI * 2);
    ctx.fill();
    // Slow clouds.
    ctx.fillStyle = 'rgba(38, 34, 66, 0.75)';
    for (let i = 0; i < 4; i += 1) {
      const cx = ((i * 340 + t * (6 + i * 2)) % 1500) - 120;
      const cy = 34 + i * 26;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 110, 13, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 70, cy + 6, 80, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawSea(t) {
    const sea = ctx.createLinearGradient(0, 215, 0, 300);
    sea.addColorStop(0, '#e08a4e');
    sea.addColorStop(0.25, '#3a6a72');
    sea.addColorStop(1, '#16323e');
    ctx.fillStyle = sea;
    ctx.fillRect(0, 215, VIEW.width, 85);
    // Sun glitter on the water.
    ctx.fillStyle = 'rgba(255, 205, 120, 0.5)';
    for (let i = 0; i < 9; i += 1) {
      const w = 26 + ((i * 37) % 60);
      const y = 224 + i * 8;
      const x = 950 - w / 2 + Math.sin(t * 1.4 + i * 2.1) * 14;
      ctx.fillRect(x, y, w, 2.5);
    }
    // Wave strokes.
    ctx.strokeStyle = 'rgba(220, 235, 235, 0.28)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 7; i += 1) {
      const y = 232 + i * 9;
      ctx.beginPath();
      for (let x = 0; x <= VIEW.width; x += 32) {
        const yy = y + Math.sin(x * 0.02 + t * 1.8 + i) * 2.5;
        if (x === 0) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    // Distant headland, dark against the sunset.
    ctx.fillStyle = '#2c2f4a';
    ctx.beginPath();
    ctx.moveTo(0, 250);
    ctx.lineTo(0, 216);
    ctx.lineTo(70, 208);
    ctx.lineTo(150, 224);
    ctx.lineTo(230, 214);
    ctx.lineTo(300, 232);
    ctx.lineTo(330, 252);
    ctx.closePath();
    ctx.fill();
    // Gulls.
    ctx.strokeStyle = 'rgba(20, 26, 43, 0.85)';
    ctx.lineWidth = 2;
    for (const g of gulls) {
      const gx = ((g.x + t * (8 + g.r * 14)) % 1400) - 60;
      const gy = g.y + Math.sin(t * 2 + g.r * 9) * 6;
      const flap = Math.sin(t * 6 + g.r * 20) * 4;
      ctx.beginPath();
      ctx.moveTo(gx - 8, gy);
      ctx.quadraticCurveTo(gx - 2, gy - 5 - flap, gx, gy);
      ctx.quadraticCurveTo(gx + 2, gy - 5 - flap, gx + 8, gy);
      ctx.stroke();
    }
  }

  function drawCliff(t) {
    const ground = ctx.createLinearGradient(0, 295, 0, 402);
    ground.addColorStop(0, '#5d6b3a');
    ground.addColorStop(0.5, '#46522e');
    ground.addColorStop(1, '#2e3a22');
    ctx.fillStyle = ground;
    ctx.fillRect(0, 295, VIEW.width, 107);
    // Rocky edge falling to the sea on the left.
    ctx.fillStyle = '#3a332a';
    ctx.beginPath();
    ctx.moveTo(0, 300);
    ctx.lineTo(90, 296);
    ctx.lineTo(70, 340);
    ctx.lineTo(30, 360);
    ctx.lineTo(0, 352);
    ctx.closePath();
    ctx.fill();
    // Grass tufts and stones, seeded so they never move.
    ctx.strokeStyle = 'rgba(190, 205, 130, 0.5)';
    ctx.lineWidth = 1.5;
    for (const p of tufts) {
      const x = p.x;
      const y = 300 + p.r * 92;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 3, y - 7);
      ctx.moveTo(x + 2, y);
      ctx.lineTo(x + 3, y - 8);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(60, 58, 52, 0.8)';
    for (const p of rocks) {
      ctx.beginPath();
      ctx.ellipse(p.x, 306 + p.r * 88, 4 + p.r * 7, 3 + p.r * 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // The worn path from cottage door to lighthouse door.
    ctx.strokeStyle = 'rgba(214, 190, 140, 0.65)';
    ctx.lineWidth = 16;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(220, 398);
    ctx.bezierCurveTo(380, 372, 520, 402, 660, 386);
    ctx.bezierCurveTo(800, 372, 920, 398, 1050, 392);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(120, 100, 70, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(220, 398);
    ctx.bezierCurveTo(380, 372, 520, 402, 660, 386);
    ctx.bezierCurveTo(800, 372, 920, 398, 1050, 392);
    ctx.stroke();
  }

  function drawCottage(state, t) {
    // Walls and roof.
    ctx.fillStyle = '#e6d9b8';
    ctx.fillRect(70, 252, 260, 146);
    ctx.fillStyle = '#8a4a3a';
    ctx.beginPath();
    ctx.moveTo(52, 254);
    ctx.lineTo(200, 182);
    ctx.lineTo(348, 254);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6e382c';
    ctx.fillRect(52, 250, 296, 8);
    // Chimney and smoke.
    ctx.fillStyle = '#7a6a58';
    ctx.fillRect(292, 196, 26, 52);
    ctx.fillStyle = 'rgba(220, 220, 215, 0.22)';
    for (let i = 0; i < 4; i += 1) {
      const sy = 186 - ((t * 12 + i * 18) % 72);
      ctx.beginPath();
      ctx.arc(305 + Math.sin(t + i) * 6, sy, 5 + i * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Warm window.
    ctx.fillStyle = '#5a3a26';
    ctx.fillRect(102, 292, 56, 56);
    ctx.fillStyle = state.lanternLit ? '#ffd98a' : '#ffcf7d';
    ctx.fillRect(108, 298, 44, 44);
    ctx.strokeStyle = '#5a3a26';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(130, 298);
    ctx.lineTo(130, 342);
    ctx.moveTo(108, 320);
    ctx.lineTo(152, 320);
    ctx.stroke();
    // Door, iron-bound.
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(196, 300, 52, 98);
    ctx.strokeStyle = '#2c1e12';
    ctx.lineWidth = 2;
    ctx.strokeRect(200, 306, 44, 90);
    ctx.fillStyle = '#c9a44a';
    ctx.beginPath();
    ctx.arc(238, 352, 4, 0, Math.PI * 2);
    ctx.fill();
    // The brass key on its hook — gone once Mara takes it.
    if (!state.keyTaken) {
      ctx.strokeStyle = '#8a6d2f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(281, 240, 7, Math.PI, 0);
      ctx.stroke();
      drawKeyShape(281, 246, 1);
    }
    // The hanging storm lantern by the door.
    drawHangingLantern(state, t);
  }

  function drawKeyShape(x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.strokeStyle = '#d8b45a';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 7);
    ctx.lineTo(0, 26);
    ctx.moveTo(0, 20);
    ctx.lineTo(7, 20);
    ctx.moveTo(0, 26);
    ctx.lineTo(7, 26);
    ctx.stroke();
    ctx.restore();
  }

  function drawHangingLantern(state, t) {
    const x = 170;
    const top = 200;
    ctx.strokeStyle = '#3a2c18';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, 196);
    ctx.lineTo(x, top);
    ctx.stroke();
    // Brass frame.
    ctx.fillStyle = '#a8842f';
    ctx.fillRect(x - 16, top, 32, 6);
    ctx.fillRect(x - 16, top + 52, 32, 6);
    ctx.fillRect(x - 16, top, 4, 58);
    ctx.fillRect(x + 12, top, 4, 58);
    ctx.beginPath();
    ctx.arc(x, top, 8, Math.PI, 0);
    ctx.fill();
    // Glass and flame.
    ctx.fillStyle = 'rgba(200, 225, 235, 0.35)';
    ctx.fillRect(x - 12, top + 6, 24, 46);
    if (state.lanternLit) {
      const flick = Math.sin(t * 9) * 1.5 + Math.sin(t * 23) * 0.8;
      const glow = ctx.createRadialGradient(x, top + 32, 2, x, top + 32, 46);
      glow.addColorStop(0, 'rgba(255, 205, 110, 0.85)');
      glow.addColorStop(1, 'rgba(255, 180, 80, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 46, top - 14, 92, 92);
      ctx.fillStyle = '#ffdf8a';
      ctx.beginPath();
      ctx.ellipse(x, top + 34, 6 + flick * 0.4, 12 + flick, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.ellipse(x, top + 36, 3, 6 + flick * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#3a3a44';
      ctx.beginPath();
      ctx.ellipse(x, top + 36, 4, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawCrate(state) {
    // Crate by the path.
    ctx.fillStyle = '#7a5a34';
    ctx.fillRect(408, 352, 72, 46);
    ctx.fillStyle = '#8f6c40';
    ctx.fillRect(408, 352, 72, 10);
    ctx.strokeStyle = '#5a4023';
    ctx.lineWidth = 2;
    ctx.strokeRect(408, 352, 72, 46);
    ctx.beginPath();
    ctx.moveTo(408, 352);
    ctx.lineTo(480, 398);
    ctx.moveTo(480, 352);
    ctx.lineTo(408, 398);
    ctx.stroke();
    // The oil can — gone once Mara takes it.
    if (!state.oilTaken) drawOilCan(452, 348);
  }

  function drawOilCan(x, y) {
    ctx.fillStyle = '#4a5a68';
    ctx.beginPath();
    ctx.moveTo(x - 24, y);
    ctx.lineTo(x - 24, y - 26);
    ctx.quadraticCurveTo(x - 24, y - 34, x - 12, y - 34);
    ctx.lineTo(x + 8, y - 34);
    ctx.lineTo(x + 8, y - 26);
    ctx.lineTo(x + 22, y - 18);
    ctx.lineTo(x + 22, y - 8);
    ctx.lineTo(x + 12, y - 8);
    ctx.lineTo(x + 12, y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6a7c8c';
    ctx.fillRect(x - 6, y - 42, 10, 10);
    ctx.fillStyle = '#c9a44a';
    ctx.beginPath();
    ctx.arc(x - 10, y - 16, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawMara(state, t) {
    const x = 600;
    const feet = 398;
    const bob = Math.sin(t * 1.6) * 1.2;
    // Shadow.
    ctx.fillStyle = 'rgba(20, 22, 30, 0.4)';
    ctx.beginPath();
    ctx.ellipse(x, feet + 2, 34, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    // Oilskin coat, mustard yellow.
    ctx.fillStyle = '#d8a83a';
    ctx.beginPath();
    ctx.moveTo(x - 20, feet - 58);
    ctx.quadraticCurveTo(x - 26, feet - 30, x - 22, feet - 2);
    ctx.lineTo(x + 22, feet - 2);
    ctx.quadraticCurveTo(x + 26, feet - 30, x + 20, feet - 58);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#b8892a';
    ctx.fillRect(x - 22, feet - 12, 44, 4);
    // Belt and buttons.
    ctx.fillStyle = '#5a4023';
    ctx.fillRect(x - 21, feet - 34, 42, 5);
    ctx.fillStyle = '#3a2c18';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(x, feet - 52 + i * 10, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    // Arms: one holds the coat shut, one shades her eyes toward the sea.
    ctx.strokeStyle = '#c89a2e';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 16, feet - 56);
    ctx.quadraticCurveTo(x - 30, feet - 40, x - 12, feet - 30);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 16, feet - 56);
    ctx.quadraticCurveTo(x + 34, feet - 66, x + 30, feet - 84);
    ctx.stroke();
    // Head and sou'wester hat.
    ctx.fillStyle = '#e8b88a';
    ctx.beginPath();
    ctx.arc(x + 2, feet - 78 + bob, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d8a83a';
    ctx.beginPath();
    ctx.arc(x + 2, feet - 84 + bob, 14, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + 2, feet - 84 + bob, 22, 6, 0, Math.PI, 0);
    ctx.fill();
    // A wisp of grey hair, and an eye on the horizon.
    ctx.fillStyle = '#cfcfc8';
    ctx.beginPath();
    ctx.arc(x - 8, feet - 76 + bob, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(x + 8, feet - 79 + bob, 1.8, 0, Math.PI * 2);
    ctx.fill();
    // If the lantern is lit, she holds its glow at her side.
    if (state.lanternLit) {
      const glow = ctx.createRadialGradient(x + 30, feet - 34, 2, x + 30, feet - 34, 34);
      glow.addColorStop(0, 'rgba(255, 205, 110, 0.7)');
      glow.addColorStop(1, 'rgba(255, 180, 80, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 4, feet - 68, 68, 68);
    }
  }

  function drawLighthouse(state, t) {
    const baseX = 990;
    const topY = 92;
    const baseY = 398;
    // Tower, tapering, red and white bands.
    ctx.fillStyle = '#f2ead8';
    ctx.beginPath();
    ctx.moveTo(baseX, baseY);
    ctx.lineTo(baseX + 22, topY + 44);
    ctx.lineTo(baseX + 118, topY + 44);
    ctx.lineTo(baseX + 140, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#b0483a';
    // The tower tapers from 140 wide at the foot to 96 at the gallery; a
    // band's edges follow that taper so both bands show around the door.
    const edgeAt = (y) => (398 - y) * (22 / 262);
    for (let i = 0; i < 2; i += 1) {
      const y0 = topY + 110 + i * 96;
      const y1 = y0 + 52;
      ctx.beginPath();
      ctx.moveTo(baseX + edgeAt(y0), y0);
      ctx.lineTo(baseX + 140 - edgeAt(y0), y0);
      ctx.lineTo(baseX + 140 - edgeAt(y1), y1);
      ctx.lineTo(baseX + edgeAt(y1), y1);
      ctx.closePath();
      ctx.fill();
    }
    // Gallery rail and lamp room.
    ctx.fillStyle = '#3a3a44';
    ctx.fillRect(baseX + 14, topY + 34, 112, 10);
    ctx.fillStyle = '#2c2c34';
    ctx.fillRect(baseX + 26, topY + 2, 88, 34);
    if (state.lampLit) {
      const flick = Math.sin(t * 7) * 0.1;
      const glow = ctx.createRadialGradient(baseX + 70, topY + 18, 4, baseX + 70, topY + 18, 90);
      glow.addColorStop(0, `rgba(255, 225, 140, ${0.95 - flick})`);
      glow.addColorStop(1, 'rgba(255, 200, 90, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(baseX - 20, topY - 72, 180, 180);
      ctx.fillStyle = '#fff3c4';
      ctx.fillRect(baseX + 34, topY + 6, 72, 26);
      // The sweeping beam.
      const ang = state.beam;
      ctx.save();
      ctx.translate(baseX + 70, topY + 18);
      ctx.rotate(Math.sin(ang) * 0.5);
      const beam = ctx.createLinearGradient(0, 0, 460, 0);
      beam.addColorStop(0, 'rgba(255, 235, 160, 0.5)');
      beam.addColorStop(1, 'rgba(255, 235, 160, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(460, -52);
      ctx.lineTo(460, 52);
      ctx.lineTo(0, 6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle = 'rgba(180, 200, 215, 0.4)';
      ctx.fillRect(baseX + 34, topY + 6, 72, 26);
    }
    // Roof cap.
    ctx.fillStyle = '#b0483a';
    ctx.beginPath();
    ctx.moveTo(baseX + 20, topY + 2);
    ctx.lineTo(baseX + 70, topY - 22);
    ctx.lineTo(baseX + 120, topY + 2);
    ctx.closePath();
    ctx.fill();
    // The iron-bound door at the tower foot.
    ctx.fillStyle = state.doorOpen ? '#1c1410' : '#4a3220';
    ctx.fillRect(1002, 296, 94, 102);
    ctx.strokeStyle = '#2c1e12';
    ctx.lineWidth = 2;
    ctx.strokeRect(1006, 300, 86, 96);
    ctx.strokeStyle = 'rgba(200, 180, 120, 0.6)';
    ctx.beginPath();
    ctx.moveTo(1049, 300);
    ctx.lineTo(1049, 396);
    ctx.stroke();
    ctx.fillStyle = '#c9a44a';
    ctx.beginPath();
    ctx.arc(1082, 350, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(1082, 350, 2, 0, Math.PI * 2);
    ctx.fillStyle = '#2c1e12';
    ctx.fill();
    if (state.doorOpen) {
      ctx.fillStyle = 'rgba(255, 210, 120, 0.85)';
      ctx.beginPath();
      ctx.moveTo(1006, 396);
      ctx.lineTo(1049, 300);
      ctx.lineTo(1049, 396);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawHotspotMarks(state, t, mouse) {
    for (const spot of HOTSPOTS) {
      const cx = spot.x + spot.w / 2;
      const cy = spot.y + spot.h / 2;
      const isHover = state.hovered === spot.id;
      const isFocus = HOTSPOTS[state.focused] && HOTSPOTS[state.focused].id === spot.id;
      const pulse = 0.55 + Math.sin(t * 3 + cx * 0.01) * 0.25;
      // A soft golden shimmer so every hotspot reads as usable.
      ctx.fillStyle = `rgba(232, 179, 76, ${isHover || isFocus ? 0.9 : 0.35 * pulse + 0.15})`;
      ctx.beginPath();
      ctx.arc(cx, cy, isHover || isFocus ? 10 : 6, 0, Math.PI * 2);
      ctx.fill();
      if (isHover || isFocus) {
        ctx.strokeStyle = `rgba(255, 220, 130, ${0.85})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 5]);
        roundRect(spot.x - 6, spot.y - 6, spot.w + 12, spot.h + 12, 10);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    // Tooltip naming the hovered hotspot.
    if (state.hovered && mouse) {
      const spot = HOTSPOTS.find((s) => s.id === state.hovered);
      if (spot) {
        const label = `${spot.label} — ${spot.hint}`;
        ctx.font = '13px Georgia, serif';
        const w = ctx.measureText(label).width + 20;
        let tx = Math.min(Math.max(mouse.x + 14, 8), VIEW.width - w - 8);
        let ty = Math.max(mouse.y - 30, 8);
        ctx.fillStyle = 'rgba(16, 20, 34, 0.92)';
        roundRect(tx, ty, w, 24, 6);
        ctx.fill();
        ctx.fillStyle = '#f0e2b8';
        ctx.fillText(label, tx + 10, ty + 16);
      }
    }
  }

  function drawItemIcon(item, x, y, size) {
    const s = size / 56;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    if (item === ITEM_OIL) drawOilCan(28, 46);
    else if (item === ITEM_KEY) drawKeyShape(28, 26, 1.6);
    else if (item === ITEM_LANTERN) {
      ctx.fillStyle = '#a8842f';
      ctx.fillRect(12, 8, 32, 6);
      ctx.fillRect(12, 46, 32, 6);
      ctx.fillRect(12, 8, 4, 44);
      ctx.fillRect(40, 8, 4, 44);
      ctx.fillStyle = '#ffdf8a';
      ctx.beginPath();
      ctx.ellipse(28, 32, 6, 11, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBar(state) {
    // Inventory strip + dialogue bar along the bottom.
    ctx.fillStyle = 'rgba(13, 17, 30, 0.94)';
    ctx.fillRect(0, 400, VIEW.width, 80);
    ctx.fillStyle = GOLD;
    ctx.fillRect(0, 400, VIEW.width, 2);
    // Inventory label and two slots.
    ctx.fillStyle = '#c9b98a';
    ctx.font = '11px Georgia, serif';
    ctx.fillText('SATCHEL', 16, 420);
    const slots = [0, 1];
    for (let i = 0; i < 2; i += 1) {
      const sx = 16 + i * 66;
      const sy = 428;
      const shown = state.inventory[i] ?? null;
      ctx.fillStyle = state.selected === shown && shown ? 'rgba(232, 179, 76, 0.3)' : 'rgba(255, 255, 255, 0.06)';
      roundRect(sx, sy, 58, 44, 6);
      ctx.fill();
      ctx.strokeStyle = state.selected === shown && shown ? GOLD : 'rgba(200, 185, 140, 0.45)';
      ctx.lineWidth = state.selected === shown && shown ? 2 : 1;
      ctx.stroke();
      if (shown) drawItemIcon(shown, sx + 1, sy - 2, 56);
      else {
        ctx.fillStyle = 'rgba(200, 185, 140, 0.4)';
        ctx.font = '10px Georgia, serif';
        ctx.fillText('empty', sx + 14, sy + 26);
      }
    }
    // Dialogue line.
    const d = state.dialogue;
    if (d) {
      ctx.fillStyle = GOLD;
      ctx.font = 'bold 13px Georgia, serif';
      ctx.fillText(`${d.speaker}:`, 170, 428);
      ctx.fillStyle = '#f0e6c8';
      ctx.font = 'italic 15px Georgia, serif';
      wrapText(d.text, 170, 450, 880, 20);
    }
    // Objective, right side.
    ctx.fillStyle = '#c9b98a';
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'right';
    const goal = state.lampLit
      ? 'The light is lit.'
      : state.lanternLit
        ? 'Unlock the lighthouse door.'
        : state.oilTaken
          ? 'Oil the storm lantern.'
          : 'Find oil for the lamp.';
    ctx.fillText(goal, 1264, 420);
    ctx.fillStyle = 'rgba(200, 185, 140, 0.6)';
    ctx.font = '11px Georgia, serif';
    ctx.fillText(state.lampLit ? 'Marrow Bay is safe tonight.' : 'Marrow Bay · dusk', 1264, 442);
    ctx.fillStyle = 'rgba(200, 185, 140, 0.45)';
    ctx.font = '10px Georgia, serif';
    ctx.fillText('Tab cycles · Enter uses · 1 / 2 pick an item', 1264, 466);
    ctx.textAlign = 'left';
  }

  function wrapText(text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let yy = y;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, yy);
        line = word;
        yy += lineHeight;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, x, yy);
  }

  function drawTitle(state) {
    ctx.fillStyle = 'rgba(10, 14, 28, 0.55)';
    ctx.fillRect(0, 0, VIEW.width, 400);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f0e2b8';
    ctx.font = 'bold 54px Georgia, serif';
    ctx.fillText('THE KEEPER’S LANTERN', VIEW.width / 2, 168);
    ctx.fillStyle = GOLD;
    ctx.fillRect(VIEW.width / 2 - 120, 188, 240, 2);
    ctx.fillStyle = '#e8dcc0';
    ctx.font = 'italic 19px Georgia, serif';
    ctx.fillText('A point-and-click tale of one keeper, one lamp, and a ship in the storm.', VIEW.width / 2, 222);
    ctx.fillStyle = '#c9b98a';
    ctx.font = '15px Georgia, serif';
    const blink = 0.6 + Math.sin(state.time * 3) * 0.4;
    ctx.globalAlpha = blink;
    ctx.fillText('Click anywhere to begin — then click what glows.', VIEW.width / 2, 268);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }

  function drawWin(state) {
    ctx.fillStyle = 'rgba(10, 14, 28, 0.35)';
    ctx.fillRect(0, 0, VIEW.width, 400);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.fillText('THE LIGHT IS LIT', VIEW.width / 2, 120);
    ctx.fillStyle = '#e8dcc0';
    ctx.font = 'italic 18px Georgia, serif';
    ctx.fillText('The mail ship rounds the point, safe in the beam. Marrow Bay sleeps easy.', VIEW.width / 2, 152);
    ctx.fillStyle = '#c9b98a';
    ctx.font = '14px Georgia, serif';
    ctx.fillText('Click anywhere to keep the lamp — or press R to play again.', VIEW.width / 2, 182);
    ctx.textAlign = 'left';
  }

  return {
    draw(state, screen, mouse) {
      const t = state.time;
      drawSky(t);
      drawSea(t);
      drawCliff(t);
      drawCottage(state, t);
      drawCrate(state);
      drawMara(state, t);
      drawLighthouse(state, t);
      if (screen === SCREEN_PLAY) drawHotspotMarks(state, t, mouse);
      drawBar(state);
      if (screen === SCREEN_TITLE) drawTitle(state);
      if (screen === SCREEN_WIN) drawWin(state);
    },
  };
}
