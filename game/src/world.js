// Sprout & Seasons — the day's work: planting, watering, harvesting,
// compost, pests, weather and the clean end of a day.
import {
  CROPS, CROP_ORDER, WEATHERS, GRID_COLS, GRID_ROWS, WATER_PER_PLOT,
  WATER_RAIN_REFILL, FERTILITY_HARVEST_COST, COMPOST_COST, DAY_SECONDS,
  TOTAL_DAYS, PEST_SQUASH_SCORE, PEST_DAY_END_HEARTS,
} from './config.js';
import {
  seasonOf, dayInSeason, plotAt, cropYield, say, addScore,
  spawnParticles, rollWeather, rollForecast,
} from './state.js';

// Plot centre in canvas pixels — render.js owns the same layout constants.
export const PLOT = { x0: 300, y0: 128, w: 116, h: 96, gap: 10 };
export function plotCenter(col, row) {
  return {
    x: PLOT.x0 + col * (PLOT.w + PLOT.gap) + PLOT.w / 2,
    y: PLOT.y0 + row * (PLOT.h + PLOT.gap) + PLOT.h / 2,
  };
}

export function plantSeed(game, col, row, sounds) {
  const plot = plotAt(game, col, row);
  if (!plot || plot.crop) return false;
  const crop = CROPS[game.selectedSeed];
  if (game.coins < crop.cost) { say(game, `Not enough coins for ${crop.name} (${crop.cost}c). Harvest something first!`); sounds.deny(); return false; }
  game.coins -= crop.cost;
  plot.crop = crop.id;
  plot.growth = 0;
  plot.watered = false;
  plot.fertility = Math.max(0, plot.fertility);
  game.planted++;
  game.dayStats.planted++;
  const c = plotCenter(col, row);
  spawnParticles(game, c.x, c.y, '#7ec850', 10, 'leaf');
  sounds.plant();
  say(game, `Planted ${crop.name} — ${crop.blurb}. Water it!`);
  return true;
}

export function waterPlot(game, col, row, sounds) {
  const plot = plotAt(game, col, row);
  if (!plot || !plot.crop) return false;
  if (plot.watered) { say(game, 'Already watered today.'); return false; }
  if (game.water < WATER_PER_PLOT) { say(game, 'Water tank empty! Wait for rain or end the day.'); sounds.deny(); return false; }
  game.water -= WATER_PER_PLOT;
  plot.watered = true;
  const c = plotCenter(col, row);
  spawnParticles(game, c.x, c.y + 10, '#4aa3df', 16, 'drop');
  sounds.water();
  say(game, 'Splish! Watered. Growth ticks up at the end of the day.');
  return true;
}

export function harvestPlot(game, col, row, sounds) {
  const plot = plotAt(game, col, row);
  if (!plot || !plot.crop) return false;
  const crop = CROPS[plot.crop];
  if (plot.growth < crop.growDays) { say(game, `${crop.name} is not ripe yet — ${plot.growth}/${crop.growDays} days grown.`); sounds.deny(); return false; }
  const { coins, score } = cropYield(game, plot.crop, plot.fertility);
  game.coins += coins;
  addScore(game, score);
  game.harvested++;
  game.dayStats.harvested++;
  if (coins > game.bestCropCoins) { game.bestCropCoins = coins; game.bestCrop = crop.name; }
  plot.fertility = Math.max(0, plot.fertility - FERTILITY_HARVEST_COST);
  const c = plotCenter(col, row);
  spawnParticles(game, c.x, c.y, '#ffd94a', 18, 'spark');
  spawnParticles(game, c.x, c.y, crop.color, 8, 'leaf');
  sounds.harvest();
  sounds.coin();
  plot.crop = null;
  plot.growth = 0;
  plot.watered = false;
  const bonus = score >= 150 ? ' — SEASON BONUS!' : '';
  say(game, `Harvested ${crop.name} for ${coins} coins (+${score} score)${bonus}`);
  return true;
}

export function compostPlot(game, col, row, sounds) {
  const plot = plotAt(game, col, row);
  if (!plot || plot.crop) return false;
  if (plot.fertility >= 100) { say(game, 'This soil is already rich.'); return false; }
  if (game.coins < COMPOST_COST) { say(game, `Compost costs ${COMPOST_COST} coins.`); sounds.deny(); return false; }
  game.coins -= COMPOST_COST;
  plot.fertility = 100;
  const c = plotCenter(col, row);
  spawnParticles(game, c.x, c.y, '#8b5a2b', 12, 'leaf');
  sounds.plant();
  say(game, 'Composted! Soil fertility back to 100%.');
  return true;
}

export function squashPest(game, col, row, sounds) {
  const plot = plotAt(game, col, row);
  if (!plot || !plot.pest) return false;
  plot.pest = null;
  game.pestsSquashed++;
  game.dayStats.squashed++;
  addScore(game, PEST_SQUASH_SCORE);
  const c = plotCenter(col, row);
  spawnParticles(game, c.x, c.y - 10, '#b06fd8', 12, 'poof');
  sounds.squash();
  say(game, `Squashed an aphid! (+${PEST_SQUASH_SCORE} score)`);
  return true;
}

// Click a plot: pest first, then harvest, then water, then plant.
export function clickPlot(game, col, row, sounds) {
  const plot = plotAt(game, col, row);
  if (!plot) return false;
  if (plot.pest) return squashPest(game, col, row, sounds);
  if (plot.crop) {
    const crop = CROPS[plot.crop];
    if (plot.growth >= crop.growDays) return harvestPlot(game, col, row, sounds);
    if (!plot.watered) return waterPlot(game, col, row, sounds);
    say(game, `${crop.name} is growing (${plot.growth}/${crop.growDays}) — watered already. End the day to grow it.`);
    return false;
  }
  return plantSeed(game, col, row, sounds);
}

export function maybeSpawnPests(game, sounds) {
  // Pests creep in from day 2, more of them in later seasons.
  if (game.day < 2) return;
  const season = seasonOf(game.day);
  const chance = 0.25 + season.index * 0.15;
  if (game.rng() > chance) return;
  const planted = [];
  game.plots.forEach((p, i) => { if (p.crop && !p.pest) planted.push(i); });
  if (!planted.length) return;
  const idx = planted[Math.floor(game.rng() * planted.length)];
  const kind = game.rng() < 0.6 ? 'aphid' : 'slug';
  game.plots[idx].pest = { kind, age: 0 };
  sounds.pestSpawn();
  say(game, kind === 'aphid' ? 'Aphids! Click them to squash before they eat your crops.' : 'A slug is munching! Click it to squash it.');
}

export function applyWeatherStart(game, sounds) {
  const w = WEATHERS[game.weather];
  if (w.rain) {
    game.water = Math.min(100, game.water + WATER_RAIN_REFILL);
    say(game, `${w.name} today — the rain waters everything free, tank refilled!`);
  } else if (game.weather === 'drought') {
    game.water = Math.max(0, game.water - w.drain);
    say(game, 'Drought! The tank lost water. Water sparingly today.');
  }
  if (w.storm) {
    game.shake = 10;
    sounds.storm();
    // Storm bruises a couple of unprotected crops back one growth stage.
    const grown = [];
    game.plots.forEach((p, i) => { if (p.crop && p.growth > 0) grown.push(i); });
    grown.sort(() => game.rng() - 0.5);
    for (const i of grown.slice(0, 2)) {
      game.plots[i].growth = Math.max(0, game.plots[i].growth - 1);
      game.plots[i].flash = 1;
    }
    say(game, 'Storm! Wind knocked some crops back a stage.');
  }
}

export function endDay(game, sounds) {
  // Growth ticks: watered crops grow one stage; pests eat unwatered ones.
  let grown = 0;
  let eaten = 0;
  for (const plot of game.plots) {
    if (!plot.crop) { plot.watered = false; continue; }
    if (plot.pest) {
      plot.growth = Math.max(0, plot.growth - 1);
      eaten++;
      plot.pest.age++;
    } else if (plot.watered) {
      plot.growth = Math.min(CROPS[plot.crop].growDays, plot.growth + 1);
      grown++;
    }
    plot.watered = false;
    plot.flash = 0;
  }
  const pestsLeft = game.plots.filter((p) => p.pest).length;
  if (pestsLeft >= PEST_DAY_END_HEARTS) {
    game.hearts -= 1;
    game.shake = 12;
    sounds.hurt();
    say(game, `Pests overran the garden overnight — lost a heart! (${game.hearts} left)`);
  } else if (eaten > 0) {
    say(game, `Day ${game.day} done: ${grown} crops grew, ${eaten} nibbled by pests.`);
  } else {
    say(game, `Day ${game.day} done: ${grown} crops grew. ${game.dayStats.harvested} harvested today.`);
  }
  sounds.dayEnd();

  if (game.hearts <= 0) { gameOver(game, 'The pests took the last heart.', sounds); return; }
  if (game.day >= TOTAL_DAYS) { gameOver(game, 'The final season has ended.', sounds); return; }

  game.day++;
  game.dayTimeLeft = DAY_SECONDS;
  game.dayStats = { planted: 0, harvested: 0, squashed: 0 };
  const season = seasonOf(game.day);
  const newSeason = dayInSeason(game.day) === 1;
  game.weather = game.forecast[0];
  rollForecast(game);
  if (newSeason) {
    sounds.season();
    say(game, `${season.name} begins! Day ${game.day} of ${TOTAL_DAYS}. ${game.weather} today.`);
  }
  applyWeatherStart(game, sounds);
  maybeSpawnPests(game, sounds);
}

export function gameOver(game, reason, sounds) {
  game.state = 'over';
  game.overReason = reason;
  sounds.gameOver();
}

export function startGame(game, sounds) {
  const fresh = game;
  fresh.state = 'play';
  fresh.weather = rollWeather(fresh, 0);
  rollForecast(fresh);
  applyWeatherStart(fresh, sounds);
  say(fresh, 'Day 1 — Spring. Plant radishes for quick coins, or save for pumpkins!');
}

export function tickDay(game, dt, sounds) {
  if (game.state !== 'play') return;
  game.dayTimeLeft -= dt;
  if (game.dayTimeLeft <= 0) endDay(game, sounds);
}
