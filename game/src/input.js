// Sprout & Seasons — mouse + keyboard input, one handler each.
// Clicking a plot plants, waters or harvests; keys do the same from the
// gardener's cursor so the game plays fully either way.
import { GRID_COLS, GRID_ROWS, CROP_ORDER } from './config.js';
import { plotAt } from './state.js';
import { PLOT, clickPlot, waterPlot, harvestPlot, compostPlot, endDay, startGame } from './world.js';

export function plotFromPoint(px, py) {
  const col = Math.floor((px - PLOT.x0) / (PLOT.w + PLOT.gap));
  const row = Math.floor((py - PLOT.y0) / (PLOT.h + PLOT.gap));
  if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
  const lx = px - (PLOT.x0 + col * (PLOT.w + PLOT.gap));
  const ly = py - (PLOT.y0 + row * (PLOT.h + PLOT.gap));
  if (lx < 0 || lx > PLOT.w || ly < 0 || ly > PLOT.h) return null;
  return { col, row };
}

export function bindInput(canvas, game, sounds) {
  const pos = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
  };

  canvas.addEventListener('mousemove', (e) => {
    const p = pos(e);
    const hit = plotFromPoint(p.x, p.y);
    if (hit) { game.cursor.col = hit.col; game.cursor.row = hit.row; }
  });

  canvas.addEventListener('click', (e) => {
    sounds.ensure();
    const p = pos(e);
    if (game.state === 'title') { startGame(game, sounds); return; }
    if (game.state === 'over') return;
    if (game.state === 'pause') { game.state = 'play'; return; }
    // End Day button (right panel, drawn at y 340–384).
    if (p.x >= 1076 && p.x <= 1250 && p.y >= 340 && p.y <= 384) { endDay(game, sounds); return; }
    // Compost button (right panel).
    if (p.x >= 1076 && p.x <= 1250 && p.y >= 444 && p.y <= 480) {
      compostPlot(game, game.cursor.col, game.cursor.row, sounds);
      return;
    }
    const hit = plotFromPoint(p.x, p.y);
    if (hit) {
      game.cursor.col = hit.col;
      game.cursor.row = hit.row;
      clickPlot(game, hit.col, hit.row, sounds);
      return;
    }
    // Seed cards (left panel): click to select a seed.
    if (p.x >= 28 && p.x <= 272) {
      for (let i = 0; i < CROP_ORDER.length; i++) {
        const y0 = 112 + i * 66;
        if (p.y >= y0 && p.y <= y0 + 58) {
          game.selectedSeed = CROP_ORDER[i];
          sounds.click();
          return;
        }
      }
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    sounds.ensure();
    const key = e.key;
    if (key === 'm' || key === 'M') { game.muted = sounds.toggleMute(); return; }
    if (game.state === 'title' && (key === 'Enter' || key === ' ')) { startGame(game, sounds); e.preventDefault(); return; }
    if (game.state === 'over' && (key === 'r' || key === 'R' || key === 'Enter')) {
      window.__restartGame && window.__restartGame();
      return;
    }
    if (game.state !== 'play' && game.state !== 'pause') return;
    if (key === 'p' || key === 'P') {
      game.state = game.state === 'pause' ? 'play' : 'pause';
      sounds.click();
      return;
    }
    if (game.state !== 'play') return;
    if (key === 'ArrowLeft' || key === 'a' || key === 'A') game.cursor.col = Math.max(0, game.cursor.col - 1);
    else if (key === 'ArrowRight' || key === 'd' || key === 'D') game.cursor.col = Math.min(GRID_COLS - 1, game.cursor.col + 1);
    else if (key === 'ArrowUp' || key === 'w' || key === 'W') game.cursor.row = Math.max(0, game.cursor.row - 1);
    else if (key === 'ArrowDown' || key === 's' || key === 'S') game.cursor.row = Math.min(GRID_ROWS - 1, game.cursor.row + 1);
    else if (key === '1' || key === '2' || key === '3' || key === '4') {
      game.selectedSeed = CROP_ORDER[Number(key) - 1];
      sounds.click();
    } else if (key === 'h' || key === 'H') harvestPlot(game, game.cursor.col, game.cursor.row, sounds);
    else if (key === 'c' || key === 'C') compostPlot(game, game.cursor.col, game.cursor.row, sounds);
    else if (key === 'n' || key === 'N') endDay(game, sounds);
    else if (key === 'Enter') {
      const plot = plotAt(game, game.cursor.col, game.cursor.row);
      if (plot) clickPlot(game, game.cursor.col, game.cursor.row, sounds);
    }
    if (key === ' ') { waterPlot(game, game.cursor.col, game.cursor.row, sounds); e.preventDefault(); }
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(key)) e.preventDefault();
  });
}
