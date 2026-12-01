// Sprout & Seasons — deterministic screenshot states (?shot=...&seed=1).
// The shots driver loads the game at a URL, the game builds the matching
// garden, and the driver screenshots the real render. Nothing is staged
// in static HTML: every pixel comes from the game's own code.
import { CROPS } from './config.js';
import { newGame, seasonOf } from './state.js';
import { plotAt } from './state.js';

function setPlot(game, col, row, cropId, growth, watered = true, fertility = 100, pest = null) {
  const plot = plotAt(game, col, row);
  plot.crop = cropId;
  plot.growth = growth;
  plot.watered = watered;
  plot.fertility = fertility;
  plot.pest = pest;
}

export function applyShot(game, name, seed) {
  const g = game;
  if (name === 'start') {
    // Title over a fresh, empty garden.
    g.state = 'title';
    g.day = 1;
    g.weather = 'sunny';
    return g;
  }
  if (name === 'play') {
    g.state = 'play';
    g.day = 3;
    g.weather = 'sunny';
    g.coins = 34;
    g.score = 120;
    g.water = 70;
    g.dayTimeLeft = 28;
    // Beds with crops at several stages of growth.
    setPlot(g, 0, 0, 'radish', 1);
    setPlot(g, 1, 0, 'radish', 0, false);
    setPlot(g, 2, 0, 'sunflower', 1);
    setPlot(g, 3, 0, 'sunflower', 2);
    setPlot(g, 4, 0, 'pumpkin', 1);
    setPlot(g, 5, 0, 'pumpkin', 2);
    setPlot(g, 0, 1, 'moonberry', 1);
    setPlot(g, 1, 1, 'radish', 1);
    setPlot(g, 2, 1, 'sunflower', 0, false);
    setPlot(g, 4, 1, 'pumpkin', 3);
    setPlot(g, 0, 2, 'radish', 1);
    setPlot(g, 3, 2, 'moonberry', 2);
    setPlot(g, 5, 2, 'sunflower', 2);
    setPlot(g, 1, 3, 'pumpkin', 0, false, 35); // poor soil, visible
    setPlot(g, 2, 3, 'radish', 1);
    g.cursor = { col: 4, row: 0 };
    g.selectedSeed = 'pumpkin';
    g.harvested = 6;
    g.planted = 14;
    g.bestCrop = 'Pumpkin';
    g.bestCropCoins = 40;
    g.message = 'Day 3 — Spring. Sunflowers are nearly ripe; water the dry beds!';
    return g;
  }
  if (name === 'season') {
    g.state = 'play';
    g.day = 10; // Autumn, day 2 of the season
    g.weather = 'storm';
    g.forecast = ['storm', 'rain', 'sunny'];
    g.coins = 86;
    g.score = 540;
    g.water = 100;
    g.dayTimeLeft = 19;
    g.hearts = 2;
    setPlot(g, 0, 0, 'moonberry', 2);
    setPlot(g, 1, 0, 'moonberry', 1);
    setPlot(g, 2, 0, 'pumpkin', 2);
    setPlot(g, 3, 0, 'pumpkin', 3);
    setPlot(g, 4, 0, 'sunflower', 2);
    setPlot(g, 5, 0, 'radish', 1);
    setPlot(g, 0, 1, 'moonberry', 2, true, 100, { kind: 'aphid', age: 0 });
    setPlot(g, 2, 1, 'sunflower', 1, true, 100, { kind: 'slug', age: 0 });
    setPlot(g, 3, 1, 'pumpkin', 1);
    setPlot(g, 4, 1, 'radish', 1);
    setPlot(g, 1, 2, 'moonberry', 2);
    setPlot(g, 3, 2, 'pumpkin', 2);
    setPlot(g, 0, 3, 'sunflower', 2);
    setPlot(g, 4, 3, 'radish', 1);
    g.cursor = { col: 0, row: 1 };
    g.selectedSeed = 'moonberry';
    g.harvested = 22;
    g.planted = 31;
    g.pestsSquashed = 9;
    g.bestCrop = 'Moonberry';
    g.bestCropCoins = 60;
    g.message = 'Storm in Autumn! Moonberries are ripe — harvest them for the season bonus!';
    return g;
  }
  if (name === 'end') {
    g.state = 'over';
    g.day = 16;
    g.weather = 'sunny';
    g.score = 1240;
    g.coins = 148;
    g.hearts = 0;
    g.harvested = 41;
    g.planted = 58;
    g.pestsSquashed = 17;
    g.bestCrop = 'Moonberry';
    g.bestCropCoins = 60;
    g.overReason = 'The final season has ended.';
    setPlot(g, 0, 0, 'pumpkin', 3);
    setPlot(g, 2, 0, 'sunflower', 2);
    setPlot(g, 4, 0, 'moonberry', 2);
    setPlot(g, 1, 2, 'radish', 1);
    return g;
  }
  return g;
}

export function buildShotGame(name, seed = 1) {
  const game = newGame(seed);
  game.elapsed = 1.5; // let the scene settle before the screenshot
  return applyShot(game, name, seed);
}
