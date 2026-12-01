// Sprout & Seasons — the garden's state: plots, wallet, days, seasons.
// One state object is the whole save: everything the renderer and the
// screenshot driver read lives here, nothing hidden in the DOM.
import {
  CROPS, CROP_ORDER, SEASONS, DAYS_PER_SEASON, TOTAL_DAYS, DAY_SECONDS,
  GRID_COLS, GRID_ROWS, START_COINS, START_WATER, START_HEARTS,
} from './config.js';
import { mulberry32, pickWeighted } from './random.js';

export function seasonOf(day) {
  const idx = Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
  return { ...SEASONS[idx], index: idx };
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function makePlot() {
  return { crop: null, growth: 0, watered: false, fertility: 100, pest: null, flash: 0 };
}

export function newGame(seed = 20261202) {
  const rng = mulberry32(seed);
  const plots = [];
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) plots.push(makePlot());
  }
  return {
    state: 'title', // title | play | pause | over
    seed,
    rng,
    day: 1,
    dayTimeLeft: DAY_SECONDS,
    coins: START_COINS,
    score: 0,
    water: START_WATER,
    hearts: START_HEARTS,
    plots,
    cursor: { col: 2, row: 1 },
    selectedSeed: 'radish',
    weather: 'sunny',
    forecast: ['sunny', 'rain', 'sunny'],
    harvested: 0,
    planted: 0,
    pestsSquashed: 0,
    bestCrop: null,
    bestCropCoins: 0,
    message: 'Welcome to Sprout & Seasons! Pick a seed, click a plot to plant.',
    messageTime: 0,
    particles: [],
    shake: 0,
    elapsed: 0,
    overReason: '',
    muted: false,
    // per-day bookkeeping
    dayStats: { planted: 0, harvested: 0, squashed: 0 },
  };
}

export function rollWeather(game, seasonIdx) {
  const rng = game.rng;
  // Later seasons get harsher: drought and storm creep in from Summer on.
  const table = seasonIdx === 0
    ? [['sunny', 55], ['rain', 35], ['drought', 10]]
    : seasonIdx === 1
      ? [['sunny', 45], ['rain', 30], ['drought', 15], ['storm', 10]]
      : seasonIdx === 2
        ? [['sunny', 40], ['rain', 25], ['drought', 20], ['storm', 15]]
        : [['sunny', 35], ['rain', 20], ['drought', 25], ['storm', 20]];
  return pickWeighted(rng, table);
}

export function rollForecast(game) {
  const season = seasonOf(game.day);
  game.forecast = [rollWeather(game, season.index), rollWeather(game, season.index), rollWeather(game, season.index)];
}

export function plotAt(game, col, row) {
  if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
  return game.plots[row * GRID_COLS + col];
}

export function readyCrops(game) {
  return game.plots.filter((p) => p.crop && p.growth >= CROPS[p.crop].growDays);
}

export function plantedCount(game) {
  return game.plots.filter((p) => p.crop).length;
}

export function pestCount(game) {
  return game.plots.filter((p) => p.pest).length;
}

export function seasonBonusApplies(game, cropId) {
  const crop = CROPS[cropId];
  return !!crop.seasonBonus && seasonOf(game.day).name === crop.seasonBonus.season;
}

export function cropYield(game, cropId, fertility) {
  const crop = CROPS[cropId];
  let coins = crop.yieldCoins;
  let score = crop.score;
  if (seasonBonusApplies(game, cropId)) {
    coins = crop.seasonBonus.yieldCoins;
    score = crop.seasonBonus.score;
  }
  if (fertility < 40) { coins = Math.max(1, Math.floor(coins / 2)); score = Math.floor(score / 2); }
  return { coins, score };
}

export function say(game, text) {
  game.message = text;
  game.messageTime = game.elapsed;
}

export function addScore(game, n) { game.score += n; }

export function spawnParticles(game, x, y, color, n, kind = 'dot') {
  for (let i = 0; i < n; i++) {
    game.particles.push({
      x, y,
      vx: (game.rng() - 0.5) * 160,
      vy: -40 - game.rng() * 140,
      life: 0.6 + game.rng() * 0.5,
      age: 0,
      color,
      size: 2 + game.rng() * 4,
      kind,
    });
  }
  if (game.particles.length > 400) game.particles.splice(0, game.particles.length - 400);
}

export function updateParticles(game, dt) {
  for (const p of game.particles) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
  }
  game.particles = game.particles.filter((p) => p.age < p.life);
  if (game.shake > 0) game.shake = Math.max(0, game.shake - dt * 30);
}
