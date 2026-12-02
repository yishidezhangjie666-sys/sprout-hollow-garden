// Every tuning number and colour in one place. The garden is a fixed 1280x720
// logical area; the renderer scales it to the window, so no rule below depends
// on the screen size.
export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** A day lasts this long in play; the season changes every three days. */
export const DAY_SECONDS = 60;
export const DAYS_PER_SEASON = 3;
export const TOTAL_DAYS = 9;

export const SEASONS = [
  { name: 'Spring', bonus: 'carrot', bonusLabel: 'Carrots x2' },
  { name: 'Summer', bonus: 'tomato', bonusLabel: 'Tomatoes x2' },
  { name: 'Autumn', bonus: 'pumpkin', bonusLabel: 'Pumpkins x2' },
];

/** 12 plots: 3 rows of 4 beds. */
export const PLOTS = { cols: 4, rows: 3, x: 60, y: 150, w: 235, h: 118, gapX: 20, gapY: 22 };

/**
 * Four crops on different schedules: cheap and fast, steady, sweet and dear,
 * slow and big. waters = how many waterings a crop needs to reach full growth;
 * growSeconds = seconds of watered time to mature; sell = coins on harvest.
 */
export const CROPS = {
  carrot: {
    key: '1', name: 'Carrot', seedCost: 3, waters: 2, growSeconds: 16, sell: 8,
    sprout: '#7ec850', leaf: '#4da33a', fruit: '#e8821e', soil: '#8a5a33',
  },
  strawberry: {
    key: '2', name: 'Strawberry', seedCost: 6, waters: 3, growSeconds: 20, sell: 12,
    sprout: '#6fbf4a', leaf: '#3f8f33', fruit: '#e83a4e', soil: '#8a5a33',
  },
  tomato: {
    key: '3', name: 'Tomato', seedCost: 5, waters: 3, growSeconds: 26, sell: 14,
    sprout: '#7ec850', leaf: '#3d7d2e', fruit: '#d92b1f', soil: '#8a5a33',
  },
  pumpkin: {
    key: '4', name: 'Pumpkin', seedCost: 8, waters: 4, growSeconds: 36, sell: 22,
    sprout: '#8fbf4a', leaf: '#4a7d2e', fruit: '#e8912a', soil: '#8a5a33',
  },
};
export const CROP_ORDER = ['carrot', 'strawberry', 'tomato', 'pumpkin'];

/** A watered bed dries out after this many seconds; a dry crop stops growing. */
export const DRY_SECONDS = 14;
/** A weed appears on a planted bed about this often, per bed, per second. */
export const WEED_CHANCE = 0.006;
/** A weed halves growth until it is pulled. */
export const WEED_SLOW = 0.5;
/** Starting coins and the water the can holds before a refill at the pond. */
export const START_COINS = 45;
export const CAN_CAPACITY = 12;

export const PALETTE = {
  skyTop: '#8ec9ee',
  skyBottom: '#dcefb4',
  sun: '#ffd94d',
  grass: '#79b34a',
  grassDark: '#679f3e',
  fence: '#a9805a',
  soil: '#7a4e2d',
  soilWet: '#5d3a20',
  soilEdge: '#9c6b3f',
  bedLabel: '#fff8e6',
  panel: '#2f3a26',
  panelEdge: '#55663f',
  text: '#f4f1e4',
  muted: '#c9cfae',
  gold: '#ffc93d',
  water: '#4db2e8',
  pond: '#5fb4dd',
  dayBox: '#e8e2c8',
  dayNow: '#ffc93d',
  weed: '#3c6e2a',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best harvest is kept between visits (this browser only). */
export const BEST_KEY = 'sprout-hollow.best';
