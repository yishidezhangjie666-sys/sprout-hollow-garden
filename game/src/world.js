// The garden itself: twelve beds, four crops on different schedules, water
// that dries, weeds that slow growth, a nine-day season and a harvest basket.
// Nothing here touches the screen; render.js paints this state.
import {
  CAN_CAPACITY, CROP_ORDER, CROPS, DAYS_PER_SEASON, DAY_SECONDS, DRY_SECONDS,
  PLOTS, SEASONS, START_COINS, TOTAL_DAYS, WEED_CHANCE, WEED_SLOW,
} from './config.js';

export const EVENT_NONE = 0;
export const EVENT_DAY_END = 1;
export const EVENT_OVER = 2;
export const EVENT_HARVEST = 4;

/** The rectangle of one bed, in field coordinates. */
export function plotRect(index) {
  const col = index % PLOTS.cols;
  const row = Math.floor(index / PLOTS.cols);
  return {
    x: PLOTS.x + col * (PLOTS.w + PLOTS.gapX),
    y: PLOTS.y + row * (PLOTS.h + PLOTS.gapY),
    w: PLOTS.w,
    h: PLOTS.h,
  };
}

/** The pond the watering can refills from, and the seed packet bar. */
export const POND = { x: 1085, y: 150, w: 130, h: 118 };
export const SEED_BAR = { x: 60, y: 600, w: 620, h: 92 };

export function seasonOf(day) {
  return SEASONS[Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON))];
}

function freshPlot() {
  return { crop: null, growth: 0, waters: 0, wet: 0, weed: false, ready: false, flash: 0 };
}

export function createWorld(random) {
  const state = {
    plots: [],
    selected: 0,
    coins: START_COINS,
    earnedTotal: 0,
    harvested: { carrot: 0, strawberry: 0, tomato: 0, pumpkin: 0 },
    harvestedTotal: 0,
    day: 1,
    dayTime: 0,
    can: CAN_CAPACITY,
    cursor: 5,
    hover: -1,
    toast: '',
    toastTime: 0,
    daySummary: null,
    over: false,
    particles: [],
    bees: [
      { x: 200, y: 120, phase: 0, speed: 0.9 },
      { x: 700, y: 90, phase: 2.1, speed: 0.7 },
      { x: 1050, y: 200, phase: 4.0, speed: 1.1 },
    ],
    clouds: [
      { x: 100, y: 60, speed: 6 },
      { x: 600, y: 40, speed: 4 },
      { x: 1000, y: 80, speed: 5 },
    ],
    time: 0,
    earnedToday: 0,
    harvestedToday: 0,
    plantedToday: 0,
  };

  function reset() {
    state.plots = Array.from({ length: PLOTS.cols * PLOTS.rows }, freshPlot);
    state.selected = 0;
    state.coins = START_COINS;
    state.earnedTotal = 0;
    state.harvested = { carrot: 0, strawberry: 0, tomato: 0, pumpkin: 0 };
    state.harvestedTotal = 0;
    state.day = 1;
    state.dayTime = 0;
    state.can = CAN_CAPACITY;
    state.cursor = 5;
    state.hover = -1;
    state.toast = '';
    state.toastTime = 0;
    state.daySummary = null;
    state.over = false;
    state.particles = [];
    state.time = 0;
    state.earnedToday = 0;
    state.harvestedToday = 0;
    state.plantedToday = 0;
  }
  reset();

  function say(message) {
    state.toast = message;
    state.toastTime = 2.5;
  }

  function addFloat(x, y, text, color) {
    state.particles.push({ kind: 'text', x, y, vy: -34, life: 1.2, max: 1.2, text, color });
  }

  function addDrops(x, y) {
    for (let i = 0; i < 10; i += 1) {
      state.particles.push({
        kind: 'drop', x: x + (random() - 0.5) * 70, y: y - 10 - random() * 30,
        vy: 160 + random() * 120, life: 0.6, max: 0.6, text: '', color: '#4db2e8',
      });
    }
  }

  function addSparkle(x, y) {
    for (let i = 0; i < 8; i += 1) {
      state.particles.push({
        kind: 'spark', x: x + (random() - 0.5) * 90, y: y + (random() - 0.5) * 50,
        vy: -20, life: 0.8, max: 0.8, text: '', color: '#ffd94d',
      });
    }
  }

  function plant(index) {
    const plot = state.plots[index];
    if (plot.crop) return 'already';
    const crop = CROPS[CROP_ORDER[state.selected]];
    if (state.coins < crop.seedCost) {
      say(`Not enough coins for ${crop.name} seeds (needs ${crop.seedCost})`);
      return 'poor';
    }
    state.coins -= crop.seedCost;
    plot.crop = CROP_ORDER[state.selected];
    plot.growth = 0;
    plot.waters = 0;
    plot.wet = 0;
    plot.weed = false;
    plot.ready = false;
    state.plantedToday += 1;
    const rect = plotRect(index);
    addDrops(rect.x + rect.w / 2, rect.y + 20);
    say(`Planted ${crop.name} — water it!`);
    return 'planted';
  }

  function water(index) {
    const plot = state.plots[index];
    if (!plot.crop) return 'empty';
    if (plot.ready) return 'ready';
    if (state.can <= 0) {
      say('Can is empty — click the pond to refill');
      return 'dry-can';
    }
    state.can -= 1;
    plot.waters += 1;
    plot.wet = DRY_SECONDS;
    const rect = plotRect(index);
    addDrops(rect.x + rect.w / 2, rect.y + rect.h / 2);
    return 'watered';
  }

  function harvest(index) {
    const plot = state.plots[index];
    if (!plot.crop || !plot.ready) return 'not-ready';
    const crop = CROPS[plot.crop];
    const season = seasonOf(state.day);
    const doubled = season.bonus === plot.crop;
    const value = crop.sell * (doubled ? 2 : 1);
    state.coins += value;
    state.earnedTotal += value;
    state.earnedToday += value;
    state.harvested[plot.crop] += 1;
    state.harvestedTotal += 1;
    state.harvestedToday += 1;
    const rect = plotRect(index);
    addFloat(rect.x + rect.w / 2, rect.y + 10, `+${value} coins${doubled ? ' x2 season!' : ''}`, '#ffc93d');
    addSparkle(rect.x + rect.w / 2, rect.y + rect.h / 2);
    state.plots[index] = freshPlot();
    return 'harvested';
  }

  function pullWeed(index) {
    const plot = state.plots[index];
    if (!plot.weed) return 'no-weed';
    plot.weed = false;
    say('Weed pulled — growth back to full speed');
    return 'weeded';
  }

  /** The one thing a click (or Space on the keyboard cursor) does, by context. */
  function useAt(x, y) {
    if (x >= POND.x && x <= POND.x + POND.w && y >= POND.y && y <= POND.y + POND.h) {
      if (state.can === CAN_CAPACITY) {
        say('Can is already full');
        return 'full';
      }
      state.can = CAN_CAPACITY;
      say('Can refilled at the pond');
      return 'refilled';
    }
    if (x >= SEED_BAR.x && x <= SEED_BAR.x + SEED_BAR.w && y >= SEED_BAR.y && y <= SEED_BAR.y + SEED_BAR.h) {
      const slot = Math.floor((x - SEED_BAR.x) / (SEED_BAR.w / CROP_ORDER.length));
      state.selected = Math.max(0, Math.min(CROP_ORDER.length - 1, slot));
      say(`${CROPS[CROP_ORDER[state.selected]].name} seeds selected (key ${state.selected + 1})`);
      return 'selected';
    }
    for (let i = 0; i < state.plots.length; i += 1) {
      const r = plotRect(i);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        const plot = state.plots[i];
        if (plot.weed) return pullWeed(i);
        if (!plot.crop) return plant(i);
        if (plot.ready) return harvest(i);
        return water(i);
      }
    }
    return 'none';
  }

  function step(dt, paused) {
    state.time += dt;
    if (state.toastTime > 0) state.toastTime -= dt;
    for (const bee of state.bees) {
      bee.phase += dt * bee.speed;
      bee.x += Math.cos(bee.phase) * 22 * dt;
      bee.y += Math.sin(bee.phase * 1.7) * 12 * dt;
      if (bee.x < 60) bee.x = 60;
      if (bee.x > 1220) bee.x = 1220;
    }
    for (const cloud of state.clouds) {
      cloud.x += cloud.speed * dt;
      if (cloud.x > 1320) cloud.x = -160;
    }
    for (const p of state.particles) {
      p.life -= dt;
      p.y += (p.vy ?? 0) * dt;
    }
    state.particles = state.particles.filter((p) => p.life > 0);
    for (const plot of state.plots) if (plot.flash > 0) plot.flash -= dt;
    if (paused || state.over) return EVENT_NONE;

    state.dayTime += dt;
    for (const plot of state.plots) {
      if (!plot.crop || plot.ready) continue;
      if (plot.wet > 0) {
        plot.wet -= dt;
        const crop = CROPS[plot.crop];
        plot.growth += (dt / crop.growSeconds) * (plot.weed ? WEED_SLOW : 1);
        if (plot.growth >= 1 && plot.waters >= crop.waters) {
          plot.growth = 1;
          plot.ready = true;
          plot.flash = 1.5;
        } else if (plot.growth >= 1) {
          plot.growth = 0.999;
        }
      }
      if (!plot.weed && random() < WEED_CHANCE * dt * 60) plot.weed = true;
    }

    if (state.dayTime >= DAY_SECONDS) {
      state.daySummary = {
        day: state.day,
        season: seasonOf(state.day).name,
        earned: state.earnedToday,
        harvested: state.harvestedToday,
        planted: state.plantedToday,
      };
      state.earnedToday = 0;
      state.harvestedToday = 0;
      state.plantedToday = 0;
      state.dayTime = 0;
      state.day += 1;
      // Unfinished crops keep their growth into the next day; dry beds stay dry.
      if (state.day > TOTAL_DAYS) {
        state.over = true;
        return EVENT_DAY_END | EVENT_OVER;
      }
      return EVENT_DAY_END;
    }
    return EVENT_NONE;
  }

  return {
    state,
    reset,
    step,
    plant,
    water,
    harvest,
    pullWeed,
    useAt,
    plotRect,
    seasonOf,
  };
}
