// Everything the player sees: sky, fence, twelve beds, the pond, the gardener
// with her watering can, the seed bar, the harvest basket and the season
// calendar. The beds are the hero; the panels stay small and tidy.
import { CAN_CAPACITY, CROP_ORDER, CROPS, DAY_SECONDS, FIELD, FONT, PALETTE, SEASONS, TOTAL_DAYS } from './config.js';
import { POND, SEED_BAR, plotRect, seasonOf } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_DAY = 'day';
export const SCREEN_OVER = 'over';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'left', weight = '600') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function drawCan(ctx, x, y, scale, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#5b8c3e';
  rr(ctx, -16, -12, 32, 24, 6);
  ctx.fill();
  ctx.fillStyle = '#4a7832';
  ctx.fillRect(-16, 8, 32, 6);
  ctx.strokeStyle = '#3d6329';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-14, -8);
  ctx.quadraticCurveTo(-26, -14, -26, 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(16, -4);
  ctx.lineTo(30, -14);
  ctx.lineTo(34, -10);
  ctx.lineTo(18, 2);
  ctx.closePath();
  ctx.fillStyle = '#7fb069';
  ctx.fill();
  ctx.fillStyle = '#2f5d1f';
  ctx.beginPath();
  ctx.arc(33, -12, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCrop(ctx, crop, growth, cx, baseY, big) {
  const c = CROPS[crop];
  const s = big ? 1.25 : 1;
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(s, s);
  if (growth < 0.25) {
    // Seeds in the soil: three little dots.
    ctx.fillStyle = '#e8d8a8';
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.arc(dx, -4, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (growth < 0.5) {
    // Sprout: two small leaves.
    ctx.strokeStyle = c.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -16);
    ctx.stroke();
    ctx.fillStyle = c.sprout;
    ctx.beginPath();
    ctx.ellipse(-9, -14, 10, 5, -0.5, 0, Math.PI * 2);
    ctx.ellipse(9, -14, 10, 5, 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (growth < 0.85) {
    // Growing bush, no fruit yet.
    ctx.fillStyle = c.leaf;
    for (const [dx, dy, r] of [[-14, -12, 13], [12, -14, 14], [0, -24, 15]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#2f5d1f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -12);
    ctx.stroke();
  } else {
    // Mature plant, heavy with fruit.
    ctx.fillStyle = c.leaf;
    for (const [dx, dy, r] of [[-16, -10, 14], [14, -12, 15], [0, -26, 16], [-6, -34, 12]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = c.fruit;
    if (crop === 'carrot') {
      // Carrot tops show above the soil; the root hides below.
      ctx.fillStyle = '#e8821e';
      ctx.beginPath();
      ctx.moveTo(-8, -2);
      ctx.lineTo(8, -2);
      ctx.lineTo(0, 12);
      ctx.closePath();
      ctx.fill();
    } else if (crop === 'pumpkin') {
      ctx.beginPath();
      ctx.arc(0, -14, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b96a12';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -26);
      ctx.lineTo(0, -2);
      ctx.stroke();
    } else if (crop === 'strawberry') {
      for (const [dx, dy] of [[-12, -16], [8, -22], [0, -8]]) {
        ctx.beginPath();
        ctx.moveTo(dx, dy);
        ctx.lineTo(dx - 5, dy + 8);
        ctx.lineTo(dx + 5, dy + 8);
        ctx.closePath();
        ctx.fill();
      }
    } else {
      for (const [dx, dy] of [[-13, -14], [10, -20], [0, -6]]) {
        ctx.beginPath();
        ctx.arc(dx, dy, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const W = FIELD.width;
  const H = FIELD.height;

  function drawBackground(state) {
    const sky = ctx.createLinearGradient(0, 0, 0, 150);
    sky.addColorStop(0, PALETTE.skyTop);
    sky.addColorStop(1, PALETTE.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, 150);
    ctx.fillStyle = PALETTE.sun;
    ctx.beginPath();
    ctx.arc(70, 62, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 217, 77, 0.25)';
    ctx.beginPath();
    ctx.arc(70, 62, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const cloud of state.clouds) {
      ctx.beginPath();
      ctx.ellipse(cloud.x, cloud.y, 46, 14, 0, 0, Math.PI * 2);
      ctx.ellipse(cloud.x + 30, cloud.y + 4, 34, 11, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(0, 130, W, H - 130);
    ctx.fillStyle = PALETTE.grassDark;
    for (let i = 0; i < 26; i += 1) {
      const gx = (i * 53 + 17) % W;
      const gy = 560 + ((i * 37) % 130);
      ctx.fillRect(gx, gy, 5, 8);
    }
    // Fence along the top of the beds.
    ctx.fillStyle = PALETTE.fence;
    ctx.fillRect(40, 128, 1200, 8);
    for (let x = 50; x < 1240; x += 90) ctx.fillRect(x, 116, 10, 26);
    // Pond, top right.
    ctx.fillStyle = '#3d7d9e';
    rr(ctx, POND.x - 4, POND.y - 4, POND.w + 8, POND.h + 8, 18);
    ctx.fill();
    ctx.fillStyle = PALETTE.pond;
    rr(ctx, POND.x, POND.y, POND.w, POND.h, 14);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(POND.x + 60, POND.y + 40, 34, 8, 0, 0, Math.PI * 2);
    ctx.ellipse(POND.x + 70, POND.y + 82, 26, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
    text(ctx, 'POND', POND.x + 65, POND.y + 66, 13, '#dff3ff', 'center', '700');
    text(ctx, 'refill can', POND.x + 65, POND.y + 106, 11, '#dff3ff', 'center');
  }

  function drawGardener(state) {
    const x = 1145;
    const y = 470;
    // Gardener standing at the beds' right edge, can in hand.
    ctx.fillStyle = '#7a4e2d';
    ctx.fillRect(x - 12, y + 30, 9, 34);
    ctx.fillRect(x + 3, y + 30, 9, 34);
    ctx.fillStyle = '#e86a5a';
    rr(ctx, x - 18, y - 12, 36, 46, 10);
    ctx.fill();
    ctx.fillStyle = '#f2c89b';
    ctx.beginPath();
    ctx.arc(x, y - 26, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffc93d';
    ctx.beginPath();
    ctx.arc(x, y - 30, 16, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(x - 17, y - 32, 34, 5);
    drawCan(ctx, x + 26, y + 8, 0.9, -0.4);
    text(ctx, 'Mia', x, y + 78, 12, PALETTE.text, 'center');
  }

  function drawBed(state, index) {
    const plot = state.plots[index];
    const r = plotRect(index);
    const wet = plot.wet > 0;
    ctx.fillStyle = wet ? PALETTE.soilWet : PALETTE.soil;
    rr(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.soilEdge;
    ctx.lineWidth = 3;
    rr(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.stroke();
    // Furrows.
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    for (let i = 1; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(r.x + 12, r.y + (r.h / 4) * i);
      ctx.lineTo(r.x + r.w - 12, r.y + (r.h / 4) * i);
      ctx.stroke();
    }
    if (plot.crop) {
      const cx = r.x + r.w / 2;
      drawCrop(ctx, plot.crop, plot.growth, cx - 42, r.y + r.h - 18, false);
      drawCrop(ctx, plot.crop, plot.growth, cx + 42, r.y + r.h - 18, false);
      drawCrop(ctx, plot.crop, Math.min(1, plot.growth + 0.08), cx, r.y + r.h - 14, true);
      if (plot.ready) {
        ctx.fillStyle = 'rgba(255, 201, 61, 0.95)';
        rr(ctx, cx - 40, r.y + 8, 80, 22, 11);
        ctx.fill();
        text(ctx, 'READY!', cx, r.y + 24, 13, '#5d3a20', 'center', '800');
        if (plot.flash > 0) {
          ctx.fillStyle = `rgba(255, 217, 77, ${0.25 + 0.2 * Math.sin(state.time * 8)})`;
          rr(ctx, r.x, r.y, r.w, r.h, 12);
          ctx.fill();
        }
      } else if (wet) {
        ctx.fillStyle = PALETTE.water;
        for (let i = 0; i < 3; i += 1) {
          ctx.beginPath();
          ctx.arc(r.x + 18 + i * 16, r.y + 14, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (plot.weed) {
        ctx.strokeStyle = PALETTE.weed;
        ctx.lineWidth = 4;
        for (const dx of [-70, -58, 62, 72]) {
          ctx.beginPath();
          ctx.moveTo(r.x + r.w / 2 + dx, r.y + r.h - 10);
          ctx.lineTo(r.x + r.w / 2 + dx - 6, r.y + r.h - 34);
          ctx.moveTo(r.x + r.w / 2 + dx, r.y + r.h - 10);
          ctx.lineTo(r.x + r.w / 2 + dx + 6, r.y + r.h - 32);
          ctx.stroke();
        }
        text(ctx, 'WEED!', r.x + r.w - 12, r.y + 22, 12, '#b7e39a', 'right', '800');
      }
    } else {
      text(ctx, '+ plant', r.x + r.w / 2, r.y + r.h / 2 + 5, 15, 'rgba(255,248,230,0.55)', 'center');
    }
    if (state.cursor === index) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      rr(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 14);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  function drawHud(state) {
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(0, 0, W, 64);
    ctx.fillStyle = PALETTE.panelEdge;
    ctx.fillRect(0, 64, W, 3);
    text(ctx, 'Sprout Hollow', 24, 38, 28, PALETTE.text, 'left', '800');
    text(ctx, 'a gardening game', 24, 58, 12, PALETTE.muted);
    const season = seasonOf(state.day);
    text(ctx, `Day ${Math.min(state.day, TOTAL_DAYS)} / ${TOTAL_DAYS}`, 470, 30, 17, PALETTE.text, 'center', '700');
    text(ctx, `${season.name}  ·  bonus: ${season.bonusLabel}`, 470, 52, 13, PALETTE.gold, 'center');
    // Day progress bar.
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    rr(ctx, 400, 56, 140, 5, 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    rr(ctx, 400, 56, 140 * Math.min(1, state.dayTime / DAY_SECONDS), 5, 2);
    ctx.fill();
    text(ctx, `Coins ${state.coins}`, 700, 30, 18, PALETTE.gold, 'center', '800');
    text(ctx, `Harvest ${state.harvestedTotal}  ·  Best ${state.best ?? 0}`, 700, 52, 13, PALETTE.muted, 'center');
    // Season calendar: nine day boxes across the top right.
    const boxW = 26;
    const boxH = 30;
    const startX = 880;
    for (let d = 1; d <= TOTAL_DAYS; d += 1) {
      const x = startX + (d - 1) * (boxW + 4);
      const s = SEASONS[Math.floor((d - 1) / 3)];
      const isNow = d === state.day && !state.over;
      const isPast = d < state.day;
      ctx.fillStyle = isNow ? PALETTE.dayNow : isPast ? '#9db183' : PALETTE.dayBox;
      rr(ctx, x, 17, boxW, boxH, 5);
      ctx.fill();
      ctx.fillStyle = s.name === 'Spring' ? '#4da33a' : s.name === 'Summer' ? '#d92b1f' : '#b96a12';
      ctx.fillRect(x, 17, boxW, 5);
      text(ctx, String(d), x + boxW / 2, 40, 14, isNow ? '#5d3a20' : '#2f3a26', 'center', '800');
    }
    text(ctx, 'SEASON CALENDAR', 880, 58, 10, PALETTE.muted, 'left', '700');
    // Watering can gauge.
    drawCan(ctx, 1240, 34, 0.8, -0.3);
    text(ctx, `${state.can}/${CAN_CAPACITY}`, 1214, 58, 12, PALETTE.water, 'center', '800');
  }

  function drawSeedBar(state) {
    ctx.fillStyle = 'rgba(47, 58, 38, 0.92)';
    rr(ctx, SEED_BAR.x, SEED_BAR.y, SEED_BAR.w, SEED_BAR.h, 12);
    ctx.fill();
    text(ctx, 'SEEDS — click a packet, or keys 1-4, then click a bed', SEED_BAR.x + 16, SEED_BAR.y + 22, 12, PALETTE.muted, 'left', '700');
    const slotW = SEED_BAR.w / CROP_ORDER.length;
    CROP_ORDER.forEach((key, i) => {
      const crop = CROPS[key];
      const x = SEED_BAR.x + i * slotW;
      const selected = state.selected === i;
      if (selected) {
        ctx.fillStyle = 'rgba(255, 201, 61, 0.25)';
        rr(ctx, x + 6, SEED_BAR.y + 28, slotW - 12, 56, 9);
        ctx.fill();
        ctx.strokeStyle = PALETTE.gold;
        ctx.lineWidth = 2;
        rr(ctx, x + 6, SEED_BAR.y + 28, slotW - 12, 56, 9);
        ctx.stroke();
      }
      ctx.save();
      ctx.translate(x + 26, SEED_BAR.y + 70);
      ctx.scale(0.7, 0.7);
      drawCrop(ctx, key, 0.95, 0, 0, false);
      ctx.restore();
      text(ctx, crop.name, x + 56, SEED_BAR.y + 50, 14, PALETTE.text, 'left', '700');
      text(ctx, `${crop.seedCost}c  ·  ${crop.growSeconds}s  ·  sells ${crop.sell}`, x + 56, SEED_BAR.y + 70, 11, PALETTE.muted);
      text(ctx, `[${crop.key}]`, x + slotW - 16, SEED_BAR.y + 50, 12, PALETTE.gold, 'right', '800');
    });
  }

  function drawHarvestPanel(state) {
    const x = 700;
    const y = 600;
    const w = 520;
    const h = 92;
    ctx.fillStyle = 'rgba(47, 58, 38, 0.92)';
    rr(ctx, x, y, w, h, 12);
    ctx.fill();
    text(ctx, 'HARVEST BASKET', x + 16, y + 22, 12, PALETTE.muted, 'left', '700');
    CROP_ORDER.forEach((key, i) => {
      const crop = CROPS[key];
      const bx = x + 16 + i * 118;
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.arc(bx + 10, y + 48, 8, 0, Math.PI * 2);
      ctx.fill();
      text(ctx, `${crop.name} x${state.harvested[key]}`, bx + 24, y + 52, 13, PALETTE.text, 'left', '700');
    });
    text(ctx, 'Click a bed to plant · water · harvest   |   Click a weed to pull it   |   P pauses', x + 16, y + 80, 12, PALETTE.muted);
  }

  function drawBees(state) {
    ctx.fillStyle = '#3a2f10';
    for (const bee of state.bees) {
      ctx.beginPath();
      ctx.ellipse(bee.x, bee.y, 6, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd94d';
      ctx.fillRect(bee.x - 3, bee.y - 4, 6, 8);
      ctx.fillStyle = '#3a2f10';
    }
    for (const p of state.particles) {
      const alpha = Math.max(0, p.life / p.max);
      if (p.kind === 'text') {
        text(ctx, p.text, p.x, p.y, 17, p.color, 'center', '800');
      } else if (p.kind === 'drop') {
        ctx.fillStyle = `rgba(77, 178, 232, ${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = `rgba(255, 217, 77, ${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawCursorCan(state, mouse) {
    if (!mouse.inside) return;
    drawCan(ctx, mouse.x, mouse.y, 0.85, -0.5);
  }

  function overlay(title, lines, foot, accent) {
    ctx.fillStyle = 'rgba(20, 28, 14, 0.62)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fbf7e6';
    rr(ctx, W / 2 - 320, 150, 640, 380, 18);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    rr(ctx, W / 2 - 320, 150, 640, 380, 18);
    ctx.stroke();
    text(ctx, title, W / 2, 220, 40, '#2f3a26', 'center', '800');
    lines.forEach((line, i) => text(ctx, line, W / 2, 280 + i * 34, 18, '#4a5540', 'center'));
    text(ctx, foot, W / 2, 490, 17, '#7a6a3f', 'center', '700');
  }

  function draw(state, screen, best, mouse) {
    ctx.clearRect(0, 0, W, H);
    const withBest = { ...state, best };
    drawBackground(withBest);
    for (let i = 0; i < state.plots.length; i += 1) drawBed(withBest, i);
    drawGardener(withBest);
    drawHud(withBest);
    drawSeedBar(withBest);
    drawHarvestPanel(withBest);
    drawBees(withBest);
    if (mouse && screen === SCREEN_PLAY) drawCursorCan(withBest, mouse);
    if (state.toastTime > 0) {
      ctx.fillStyle = 'rgba(20, 28, 14, 0.8)';
      ctx.font = `600 14px ${FONT}`;
      const tw = ctx.measureText(state.toast).width + 36;
      rr(ctx, W / 2 - tw / 2, 560, tw, 30, 15);
      ctx.fill();
      text(ctx, state.toast, W / 2, 581, 14, '#f4f1e4', 'center');
    }
    if (screen === SCREEN_TITLE) {
      overlay('Sprout Hollow', [
        'Plant seeds, water them, pull the weeds,',
        'and harvest before the season turns.',
        'Carrots are quick, pumpkins pay big —',
        'and the season bonus crop pays double.',
        'Click a bed to plant, water or harvest.',
      ], 'Click or press Space to start  ·  Best harvest: ' + best, PALETTE.gold);
    } else if (screen === SCREEN_DAY && state.daySummary) {
      const s = state.daySummary;
      overlay(`Day ${s.day} done — ${s.season}`, [
        `Earned ${s.earned} coins  ·  Harvested ${s.harvested} crops  ·  Planted ${s.planted}`,
        state.day > TOTAL_DAYS ? 'That was the last day!' : `Tomorrow: Day ${s.day + 1} of ${TOTAL_DAYS} — ${seasonOf(s.day + 1).name}`,
        `Coins ${state.coins}  ·  Total harvest ${state.harvestedTotal}`,
      ], 'Click or press Space for the next day', '#7ec850');
    } else if (screen === SCREEN_PAUSED) {
      overlay('Paused', ['The garden waits for you.', 'Your crops will not grow while paused.'], 'Press P or Space to keep gardening', PALETTE.water);
    } else if (screen === SCREEN_OVER) {
      overlay('Harvest Festival!', [
        `Nine days of gardening, done.`,
        `Total earned: ${state.earnedTotal} coins`,
        `Total harvested: ${state.harvestedTotal} crops`,
        `Best harvest so far: ${Math.max(best, state.earnedTotal)} coins`,
      ], 'Click or press Space to plant a new garden', PALETTE.gold);
    }
  }

  return { draw, drawCursorCan };
}
