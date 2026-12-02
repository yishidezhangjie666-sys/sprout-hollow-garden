// The screenshot scenes behind ?shot=start|play|harvest|end. Each one runs the
// real rules forward from a fresh garden with a simple auto-gardener (plant the
// empty beds, water the dry ones, pull weeds, harvest what is ripe, refill at
// the pond), so every frame is what a real game looks like and the same seed
// always grows the same frame.
import { CAN_CAPACITY, CROP_ORDER, STEP } from './config.js';
import { EVENT_DAY_END, EVENT_OVER } from './world.js';
import { SCREEN_DAY, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** One round of tending: every bed gets the action it needs right now. */
function tend(world) {
  const state = world.state;
  if (state.can <= 0) state.can = CAN_CAPACITY;
  for (let i = 0; i < state.plots.length; i += 1) {
    const plot = state.plots[i];
    if (plot.weed) {
      world.pullWeed(i);
      continue;
    }
    if (!plot.crop) {
      state.selected = i % CROP_ORDER.length;
      world.plant(i);
    } else if (plot.ready) {
      world.harvest(i);
    } else if (plot.wet <= 0) {
      world.water(i);
    }
  }
}

/**
 * Run the garden forward `seconds` of game time, tending every half second,
 * and return the events the last step raised.
 */
function simulate(world, seconds) {
  let events = 0;
  let sinceTend = 0;
  for (let t = 0; t < seconds; t += STEP) {
    sinceTend += STEP;
    if (sinceTend >= 0.5) {
      tend(world);
      sinceTend = 0;
    }
    events = world.step(STEP, false);
    if (events & EVENT_OVER) break;
  }
  return events;
}

/**
 * Set `world` to the named scene and return the screen to draw over it and
 * the best harvest to show. Any other name is the title scene.
 */
export function stageShot(name, world) {
  world.reset();
  let scene;
  if (name === 'play') {
    simulate(world, 30);
    scene = { screen: SCREEN_PLAY, best: Math.max(0, world.state.earnedTotal) };
  } else if (name === 'harvest') {
    simulate(world, 52);
    scene = { screen: SCREEN_PLAY, best: Math.max(0, world.state.earnedTotal) };
  } else if (name === 'end') {
    simulate(world, 9 * 60 + 5);
    scene = { screen: SCREEN_OVER, best: Math.max(0, world.state.earnedTotal) };
  } else {
    // Title: a young garden, five seconds in, sprouts just showing.
    simulate(world, 5);
    scene = { screen: SCREEN_TITLE, best: 0 };
  }
  // A transient toast from the tending would sit over the seed bar; the photo
  // is taken after it fades. The frame is still the real game state.
  world.state.toast = '';
  world.state.toastTime = 0;
  // The can refills free at the pond; the photo is taken with a full can.
  if (name === 'play' || name === 'harvest') world.state.can = CAN_CAPACITY;
  return scene;
}
