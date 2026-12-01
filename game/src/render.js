// Sprout & Seasons — all drawing: one 1280x720 canvas, original art in code.
// The beds are the hero; the HUD frames them and never covers them.
import { CROPS, CROP_ORDER, SEASONS, DAYS_PER_SEASON, TOTAL_DAYS, GRID_COLS, GRID_ROWS, WATER_PER_PLOT } from './config.js';
import { seasonOf, dayInSeason, plantedCount, readyCrops, pestCount, seasonBonusApplies } from './state.js';
import { PLOT, plotCenter } from './world.js';

export const W = 1280;
export const H = 720;

const FONT = (px, bold = false) => `${bold ? 'bold ' : ''}${px}px "Trebuchet MS", Verdana, sans-serif`;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function heart(ctx, x, y, s, fill) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 16, s / 16);
  ctx.beginPath();
  ctx.moveTo(8, 14);
  ctx.bezierCurveTo(0, 8, 0, 2, 4, 2);
  ctx.bezierCurveTo(6.5, 2, 8, 4, 8, 5.5);
  ctx.bezierCurveTo(8, 4, 9.5, 2, 12, 2);
  ctx.bezierCurveTo(16, 2, 16, 8, 8, 14);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

function drawCrop(ctx, crop, stage, maxStage, x, y, scale = 1) {
  // stage 0: sprout, 1: growing stem, 2+: ripe fruit/flower. Recognisable at every stage.
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const frac = maxStage === 0 ? 1 : stage / maxStage;
  if (stage === 0) {
    ctx.strokeStyle = '#2f7d32'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -12); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(-7, -12, 8, 4, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(7, -12, 8, 4, 0.6, 0, Math.PI * 2); ctx.fill();
  } else {
    const stemH = 14 + frac * 18;
    ctx.strokeStyle = '#2f7d32'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -stemH); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(-10, -stemH * 0.5, 11, 5, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(10, -stemH * 0.6, 11, 5, 0.5, 0, Math.PI * 2); ctx.fill();
    if (crop.id === 'radish') {
      ctx.fillStyle = '#e2543e';
      ctx.beginPath(); ctx.arc(0, -stemH - 4, 9 + frac * 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(-3, -stemH - 6, 2, 0, Math.PI * 2); ctx.fill();
    } else if (crop.id === 'sunflower') {
      ctx.fillStyle = '#f2b705';
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath(); ctx.ellipse(Math.cos(a) * 13, -stemH - 10 + Math.sin(a) * 13, 7, 4, a, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#6b4423';
      ctx.beginPath(); ctx.arc(0, -stemH - 10, 9, 0, Math.PI * 2); ctx.fill();
    } else if (crop.id === 'pumpkin') {
      ctx.fillStyle = '#ef7d1a';
      ctx.beginPath(); ctx.ellipse(0, -6, 16 + frac * 8, 12 + frac * 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c85f0e'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, -18 - frac * 6); ctx.lineTo(0, 6); ctx.stroke();
    } else if (crop.id === 'moonberry') {
      ctx.fillStyle = '#8b6fd8';
      const n = 3 + Math.floor(frac * 3);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + 0.5;
        ctx.beginPath(); ctx.arc(Math.cos(a) * 11, -stemH - 8 + Math.sin(a) * 8, 5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#e8ddff';
      ctx.beginPath(); ctx.arc(0, -stemH - 8, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

function drawPest(ctx, kind, x, y, t) {
  const bob = Math.sin(t * 6 + x) * 3;
  ctx.save();
  ctx.translate(x, y + bob);
  if (kind === 'aphid') {
    ctx.fillStyle = '#9b59b6';
    ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7d3c98';
    ctx.beginPath(); ctx.arc(0, -8, 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5b2c6f'; ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.moveTo(i * 6, 6); ctx.lineTo(i * 9, 14); ctx.stroke();
    }
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(-3, -9, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(3, -9, 2, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#7d8c4a';
    ctx.beginPath(); ctx.ellipse(0, 0, 15, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5d6b35';
    ctx.beginPath(); ctx.arc(11, -4, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5d6b35'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(9, -8); ctx.lineTo(8, -14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, -8); ctx.lineTo(14, -14); ctx.stroke();
  }
  ctx.fillStyle = '#c0392b';
  ctx.font = FONT(18, true);
  ctx.textAlign = 'center';
  ctx.fillText('!', 0, -24);
  ctx.restore();
}

function drawGardener(ctx, x, y, watering, t) {
  // The gardener stands at the cursor plot, watering can in hand.
  ctx.save();
  ctx.translate(x, y);
  const bob = Math.sin(t * 2) * 1.5;
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(0, 2, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
  // body: green apron overalls
  ctx.fillStyle = '#3f7d3a';
  roundRect(ctx, -13, -34 + bob, 26, 30, 8); ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(-13, -20 + bob, 26, 5);
  // head + straw hat
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath(); ctx.arc(0, -42 + bob, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath(); ctx.ellipse(0, -50 + bob, 17, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath(); ctx.arc(0, -52 + bob, 9, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#2c2c2c';
  ctx.beginPath(); ctx.arc(-4, -43 + bob, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(4, -43 + bob, 1.6, 0, Math.PI * 2); ctx.fill();
  // watering can in hand
  ctx.fillStyle = '#4aa3df';
  roundRect(ctx, 12, -30 + bob, 16, 12, 3); ctx.fill();
  ctx.strokeStyle = '#2f7db8'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(28, -26 + bob); ctx.lineTo(38, -18 + bob); ctx.stroke();
  if (watering) {
    ctx.fillStyle = '#7cc4f0';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.arc(38 + i * 2, -12 + bob + i * 5, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

function drawWaterCanIcon(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#4aa3df';
  roundRect(ctx, -12, -8, 24, 16, 4); ctx.fill();
  ctx.strokeStyle = '#2f7db8'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(12, -2); ctx.lineTo(22, 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-12, -2); ctx.arc(-16, -4, 6, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  ctx.restore();
}

export function render(ctx, game) {
  const t = game.elapsed;
  ctx.save();
  if (game.shake > 0) {
    ctx.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake);
  }
  const season = seasonOf(game.day);
  // Sky / grass background shifts with the season.
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, season.sky);
  grad.addColorStop(0.12, '#a8d88a');
  grad.addColorStop(1, '#6fae5e');
  ctx.fillStyle = grad;
  ctx.fillRect(-20, -20, W + 40, H + 40);

  drawGarden(ctx, game, t);
  drawLeftPanel(ctx, game, t);
  drawRightPanel(ctx, game, t);
  drawHud(ctx, game, t);
  drawBottomBar(ctx, game, t);
  if (game.weather === 'rain' || game.weather === 'storm') drawRain(ctx, t, game.weather === 'storm');
  if (game.state === 'title') drawTitle(ctx, game, t);
  if (game.state === 'pause') drawPause(ctx, game);
  if (game.state === 'over') drawGameOver(ctx, game);
  ctx.restore();
}

function drawGarden(ctx, game, t) {
  // Fence + soil beds.
  ctx.fillStyle = '#8b5a2b';
  ctx.fillRect(PLOT.x0 - 16, PLOT.y0 - 26, GRID_COLS * (PLOT.w + PLOT.gap) - PLOT.gap + 32, 12);
  ctx.fillStyle = '#6b4423';
  for (let c = 0; c <= GRID_COLS; c++) {
    ctx.fillRect(PLOT.x0 - 16 + c * ((GRID_COLS * (PLOT.w + PLOT.gap) - PLOT.gap + 32) / GRID_COLS) - 3, PLOT.y0 - 34, 6, 20);
  }
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      const plot = game.plots[row * GRID_COLS + col];
      const x = PLOT.x0 + col * (PLOT.w + PLOT.gap);
      const y = PLOT.y0 + row * (PLOT.h + PLOT.gap);
      const isCursor = game.cursor.col === col && game.cursor.row === row && game.state === 'play';
      // soil
      ctx.fillStyle = plot.flash > 0 ? '#a07850' : '#7a4a21';
      roundRect(ctx, x, y, PLOT.w, PLOT.h, 10); ctx.fill();
      ctx.fillStyle = '#8b5a2b';
      ctx.fillRect(x + 8, y + 10, PLOT.w - 16, 4);
      ctx.fillRect(x + 8, y + PLOT.h / 2, PLOT.w - 16, 4);
      ctx.fillRect(x + 8, y + PLOT.h - 14, PLOT.w - 16, 4);
      // fertility: pale soil when poor
      if (plot.fertility < 40) {
        ctx.fillStyle = 'rgba(220,200,160,0.35)';
        roundRect(ctx, x, y, PLOT.w, PLOT.h, 10); ctx.fill();
        ctx.fillStyle = '#5b4636';
        ctx.font = FONT(11, true); ctx.textAlign = 'left';
        ctx.fillText('poor soil', x + 8, y + PLOT.h - 6);
      }
      if (plot.crop) {
        const crop = CROPS[plot.crop];
        drawCrop(ctx, crop, plot.growth, crop.growDays, x + PLOT.w / 2, y + PLOT.h - 18, 1);
        if (plot.growth >= crop.growDays) {
          ctx.fillStyle = '#ffd94a';
          ctx.font = FONT(13, true); ctx.textAlign = 'center';
          ctx.fillText('READY!', x + PLOT.w / 2, y + 18);
        } else {
          ctx.fillStyle = 'rgba(255,255,255,0.85)';
          ctx.font = FONT(11, true); ctx.textAlign = 'center';
          ctx.fillText(`${plot.growth}/${crop.growDays} ${plot.watered ? '💧' : '· dry'}`, x + PLOT.w / 2, y + 16);
        }
      } else if (!plot.pest) {
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.font = FONT(12); ctx.textAlign = 'center';
        ctx.fillText('+ plant', x + PLOT.w / 2, y + PLOT.h / 2 + 4);
      }
      if (isCursor) {
        ctx.strokeStyle = '#ffd94a'; ctx.lineWidth = 4;
        roundRect(ctx, x - 3, y - 3, PLOT.w + 6, PLOT.h + 6, 12); ctx.stroke();
        drawGardener(ctx, x + PLOT.w / 2, y + PLOT.h - 4, plot.crop && !plot.watered, t);
      }
      if (plot.pest) {
        // Pests sit in the plot's top-right corner, ringed red, drawn last
        // so the gardener never hides them: click the pest to squash it.
        ctx.fillStyle = 'rgba(192,57,43,0.9)';
        ctx.beginPath(); ctx.arc(x + PLOT.w - 20, y + 22, 17, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(x + PLOT.w - 20, y + 22, 17, 0, Math.PI * 2); ctx.stroke();
        drawPest(ctx, plot.pest.kind, x + PLOT.w - 20, y + 26, t);
      }
    }
  }
  // Season banner above the beds.
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  roundRect(ctx, PLOT.x0 - 16, PLOT.y0 - 58, GRID_COLS * (PLOT.w + PLOT.gap) - PLOT.gap + 32, 26, 8); ctx.fill();
  ctx.fillStyle = '#2c4a1e';
  ctx.font = FONT(15, true); ctx.textAlign = 'center';
  ctx.fillText(`🌱 ${seasonOf(game.day).name} Garden — ${plantedCount(game)} growing · ${readyCrops(game).length} ready · ${pestCount(game)} pests`, PLOT.x0 + (GRID_COLS * (PLOT.w + PLOT.gap) - PLOT.gap) / 2, PLOT.y0 - 40);
}

function drawLeftPanel(ctx, game, t) {
  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  roundRect(ctx, 16, 76, 268, 478, 12); ctx.fill();
  ctx.fillStyle = '#2c4a1e';
  ctx.font = FONT(17, true); ctx.textAlign = 'left';
  ctx.fillText('🌾 Seed Inventory', 30, 102);
  // Seed cards.
  let y = 112;
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const selected = game.selectedSeed === id;
    const afford = game.coins >= crop.cost;
    ctx.fillStyle = selected ? '#fff3c4' : '#f4efe2';
    roundRect(ctx, 28, y, 244, 58, 9); ctx.fill();
    ctx.strokeStyle = selected ? '#e8a100' : '#c9b98a';
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, 28, y, 244, 58, 9); ctx.stroke();
    drawCrop(ctx, crop, crop.growDays, crop.growDays, 58, y + 42, 0.9);
    ctx.fillStyle = '#2c4a1e';
    ctx.font = FONT(15, true);
    ctx.fillText(`[${crop.key}] ${crop.name} — ${crop.cost}c`, 82, y + 20);
    ctx.font = FONT(12);
    ctx.fillStyle = afford ? '#4a6b2a' : '#b03a2e';
    ctx.fillText(`${crop.blurb} · +${crop.yieldCoins}c`, 82, y + 38);
    if (id === 'moonberry') {
      ctx.fillStyle = seasonBonusApplies(game, id) ? '#6a3fb5' : '#8a7a9e';
      ctx.font = FONT(11, true);
      ctx.fillText(seasonBonusApplies(game, id) ? '★ AUTUMN BONUS LIVE!' : 'Autumn bonus: 60c', 82, y + 52);
    } else {
      ctx.fillStyle = '#6b7a5a';
      ctx.font = FONT(11);
      ctx.fillText(`ripe in ${crop.growDays} day${crop.growDays > 1 ? 's' : ''} · +${crop.score} score`, 82, y + 52);
    }
    y += 66;
  }
  // Watering can in hand.
  const canY = y + 8;
  ctx.fillStyle = '#e8f4fd';
  roundRect(ctx, 28, canY, 244, 52, 9); ctx.fill();
  drawWaterCanIcon(ctx, 56, canY + 26, 1.1);
  ctx.fillStyle = '#1f5c8a';
  ctx.font = FONT(14, true);
  ctx.fillText('Watering can in hand', 82, canY + 20);
  ctx.font = FONT(12);
  ctx.fillText(`Tank: ${Math.round(game.water)} / 100  (${WATER_PER_PLOT} per plot)`, 82, canY + 40);
  // Season calendar.
  const calY = canY + 64;
  ctx.fillStyle = '#2c4a1e';
  ctx.font = FONT(15, true);
  ctx.fillText("📅 Season Calendar", 30, calY + 8);
  let cy = calY + 18;
  for (let s = 0; s < SEASONS.length; s++) {
    ctx.fillStyle = SEASONS[s].color;
    ctx.font = FONT(11, true);
    ctx.fillText(SEASONS[s].name.slice(0, 3), 30, cy + 11);
    for (let d = 0; d < DAYS_PER_SEASON; d++) {
      const dayNum = s * DAYS_PER_SEASON + d + 1;
      const dx = 78 + d * 26;
      const isToday = dayNum === game.day;
      const isPast = dayNum < game.day;
      ctx.fillStyle = isToday ? '#c0392b' : isPast ? SEASONS[s].color : '#ffffff';
      ctx.beginPath(); ctx.arc(dx + 9, cy + 7, isToday ? 10 : 8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#7a6a4a'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(dx + 9, cy + 7, isToday ? 10 : 8, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = isPast || isToday ? '#fff' : '#5a4a2a';
      ctx.font = FONT(9, true); ctx.textAlign = 'center';
      ctx.fillText(String(dayNum), dx + 9, cy + 10);
    }
    cy += 24;
  }
  ctx.textAlign = 'left';
}

function drawRightPanel(ctx, game, t) {
  const x = 1062;
  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  roundRect(ctx, x, 76, 202, 466, 12); ctx.fill();
  ctx.fillStyle = '#2c4a1e';
  ctx.font = FONT(16, true); ctx.textAlign = 'left';
  ctx.fillText('🧑‍🌾 Gardener', x + 14, 102);
  ctx.font = FONT(13);
  ctx.fillStyle = '#4a5a3a';
  const lines = [
    `Day ${game.day} of ${TOTAL_DAYS}`,
    `Weather: ${game.weather}`,
    `Forecast: ${game.forecast.join(' · ')}`,
    '',
    `Harvested: ${game.harvested}`,
    `Planted: ${game.planted}`,
    `Pests squashed: ${game.pestsSquashed}`,
    `Best crop: ${game.bestCrop ?? '—'}`,
    game.bestCrop ? `  (${game.bestCropCoins} coins)` : '',
  ];
  let y = 126;
  for (const line of lines) { ctx.fillText(line, x + 14, y); y += 22; }
  // End Day button.
  const btnY = 340;
  ctx.fillStyle = '#2f7d32';
  roundRect(ctx, x + 14, btnY, 174, 44, 10); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = FONT(16, true); ctx.textAlign = 'center';
  ctx.fillText('🌙 End Day  [N]', x + 101, btnY + 28);
  ctx.fillStyle = '#4a5a3a';
  ctx.font = FONT(12); ctx.textAlign = 'left';
  ctx.fillText(`${Math.ceil(game.dayTimeLeft)}s left today`, x + 14, btnY + 64);
  // day progress bar
  ctx.fillStyle = '#d8d2b8';
  roundRect(ctx, x + 14, btnY + 72, 174, 10, 5); ctx.fill();
  ctx.fillStyle = '#f2c14e';
  const frac = Math.max(0, Math.min(1, game.dayTimeLeft / 45));
  roundRect(ctx, x + 14, btnY + 72, 174 * frac, 10, 5); ctx.fill();
  // Compost button.
  const cY = btnY + 104;
  ctx.fillStyle = '#8b5a2b';
  roundRect(ctx, x + 14, cY, 174, 36, 9); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = FONT(14, true); ctx.textAlign = 'center';
  ctx.fillText('🪱 Compost plot [C]', x + 101, cY + 23);
  ctx.fillStyle = '#4a5a3a';
  ctx.font = FONT(11); ctx.textAlign = 'left';
  ctx.fillText('Restores poor soil to 100%', x + 14, cY + 54);
  ctx.fillText('(4 coins, empty plot)', x + 14, cY + 70);
  ctx.textAlign = 'left';
}

function drawHud(ctx, game, t) {
  ctx.fillStyle = '#2c4a1e';
  ctx.fillRect(0, 0, W, 64);
  ctx.fillStyle = '#8bc34a';
  ctx.fillRect(0, 64, W, 4);
  // Score at top, big.
  ctx.fillStyle = '#ffd94a';
  ctx.font = FONT(30, true); ctx.textAlign = 'left';
  ctx.fillText(`SCORE  ${game.score}`, 20, 42);
  // Coins.
  ctx.fillStyle = '#fff';
  ctx.font = FONT(22, true);
  ctx.fillText(`🪙 ${game.coins}`, 300, 40);
  // Water tank bar.
  ctx.fillStyle = '#fff';
  ctx.font = FONT(15, true);
  ctx.fillText('💧 Water', 470, 26);
  ctx.fillStyle = '#123';
  roundRect(ctx, 470, 32, 150, 16, 8); ctx.fill();
  ctx.fillStyle = '#4aa3df';
  roundRect(ctx, 470, 32, 150 * (game.water / 100), 16, 8); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = FONT(12, true); ctx.textAlign = 'center';
  ctx.fillText(`${Math.round(game.water)}`, 545, 44);
  ctx.textAlign = 'left';
  // Day + season.
  const season = seasonOf(game.day);
  ctx.fillStyle = season.color;
  roundRect(ctx, 660, 12, 250, 40, 10); ctx.fill();
  ctx.fillStyle = '#2c2c2c';
  ctx.font = FONT(18, true); ctx.textAlign = 'center';
  ctx.fillText(`Day ${game.day} · ${season.name} ${dayInSeason(game.day)}/${DAYS_PER_SEASON}`, 785, 38);
  ctx.textAlign = 'left';
  // Weather chip.
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  roundRect(ctx, 930, 12, 120, 40, 10); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = FONT(16, true); ctx.textAlign = 'center';
  ctx.fillText(game.weather === 'rain' ? '🌧 Rain' : game.weather === 'storm' ? '⛈ Storm' : game.weather === 'drought' ? '☀️ Drought' : '☀️ Sunny', 990, 38);
  // Hearts in the corner.
  for (let i = 0; i < 3; i++) {
    heart(ctx, 1100 + i * 34, 32, 26, i < game.hearts ? '#e2543e' : 'rgba(255,255,255,0.25)');
  }
  ctx.fillStyle = '#fff';
  ctx.font = FONT(13, true); ctx.textAlign = 'left';
  ctx.fillText('lives', 1204, 40);
}

function drawBottomBar(ctx, game, t) {
  ctx.fillStyle = 'rgba(44,74,30,0.92)';
  roundRect(ctx, 16, 556, 1248, 62, 10); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = FONT(15); ctx.textAlign = 'left';
  ctx.fillText(game.message, 32, 580);
  ctx.fillStyle = '#cfe8a8';
  ctx.font = FONT(13);
  ctx.fillText('Click plot: plant / water / harvest · Click pest: squash · 1–4 seeds · W/Space water · H harvest · C compost · N end day · P pause · M mute', 32, 604);
  // Day timer strip.
  ctx.fillStyle = '#ffd94a';
  ctx.font = FONT(13, true); ctx.textAlign = 'right';
  ctx.fillText(`⏱ ${Math.ceil(game.dayTimeLeft)}s`, 1248, 580);
  ctx.textAlign = 'left';
}

function drawRain(ctx, t, storm) {
  ctx.save();
  ctx.strokeStyle = storm ? 'rgba(180,200,255,0.55)' : 'rgba(140,180,255,0.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 60; i++) {
    const x = ((i * 173 + t * 320) % 1360) - 40;
    const y = ((i * 97 + t * 520) % 780) - 40;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 18); ctx.stroke();
  }
  if (storm) {
    ctx.fillStyle = `rgba(40,50,90,${0.10 + 0.06 * Math.sin(t * 3)})`;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

function drawTitle(ctx, game, t) {
  ctx.fillStyle = 'rgba(20,40,15,0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fffbe8';
  roundRect(ctx, 290, 110, 700, 480, 18); ctx.fill();
  ctx.strokeStyle = '#2f7d32'; ctx.lineWidth = 4;
  roundRect(ctx, 290, 110, 700, 480, 18); ctx.stroke();
  ctx.fillStyle = '#2f7d32';
  ctx.font = FONT(52, true); ctx.textAlign = 'center';
  ctx.fillText('🌱 Sprout & Seasons', 640, 190);
  ctx.fillStyle = '#5a7a3a';
  ctx.font = FONT(20);
  ctx.fillText('An original gardening strategy game', 640, 228);
  ctx.fillStyle = '#2c4a1e';
  ctx.font = FONT(17); ctx.textAlign = 'left';
  const lines = [
    '• Plant seeds in the beds — radishes pay fast, pumpkins pay big.',
    '• Water every day: growth only ticks for watered crops.',
    '• Moonberries pay 5× — but only if harvested in Autumn.',
    '• Harvests wear the soil out. Compost a plot to restore it.',
    '• Rain waters free. Drought drains the tank. Storms bruise crops.',
    '• Squash aphids and slugs — if 3 pests survive the day, lose a heart.',
    '• 16 days, 4 seasons. Survive to the end of Winter!',
  ];
  let y = 272;
  for (const line of lines) { ctx.fillText(line, 330, y); y += 32; }
  ctx.fillStyle = '#2f7d32';
  roundRect(ctx, 440, 500, 400, 56, 12); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = FONT(22, true); ctx.textAlign = 'center';
  ctx.fillText('▶  Press Enter or Click to Play', 640, 536);
  ctx.fillStyle = '#6b7a5a';
  ctx.font = FONT(14);
  ctx.fillText('Mouse + keyboard · 1–4 seeds · W water · H harvest · N end day', 640, 572);
  ctx.textAlign = 'left';
}

function drawPause(ctx, game) {
  ctx.fillStyle = 'rgba(20,40,15,0.6)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fff';
  ctx.font = FONT(44, true); ctx.textAlign = 'center';
  ctx.fillText('Paused', 640, 340);
  ctx.font = FONT(18);
  ctx.fillText('Press P to keep gardening', 640, 380);
  ctx.textAlign = 'left';
}

function drawGameOver(ctx, game) {
  ctx.fillStyle = 'rgba(20,40,15,0.62)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fffbe8';
  roundRect(ctx, 340, 130, 600, 440, 18); ctx.fill();
  ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 4;
  roundRect(ctx, 340, 130, 600, 440, 18); ctx.stroke();
  ctx.fillStyle = '#c0392b';
  ctx.font = FONT(40, true); ctx.textAlign = 'center';
  ctx.fillText('🌻 Season Over!', 640, 200);
  ctx.fillStyle = '#2c4a1e';
  ctx.font = FONT(18);
  ctx.fillText(game.overReason, 640, 236);
  ctx.fillStyle = '#2f7d32';
  ctx.font = FONT(20, true);
  ctx.fillText('FINAL SCORE', 640, 290);
  ctx.fillStyle = '#e8a100';
  ctx.font = FONT(64, true);
  ctx.fillText(String(game.score), 640, 356);
  ctx.fillStyle = '#2c4a1e';
  ctx.font = FONT(19);
  const stats = [
    `Days survived: ${game.day} of ${TOTAL_DAYS}`,
    `Crops harvested: ${game.harvested}`,
    `Coins earned: ${game.coins}  ·  Pests squashed: ${game.pestsSquashed}`,
    `Best crop: ${game.bestCrop ?? 'none'}${game.bestCrop ? ` (${game.bestCropCoins} coins)` : ''}`,
  ];
  let y = 400;
  for (const s of stats) { ctx.fillText(s, 640, y); y += 30; }
  ctx.fillStyle = '#2f7d32';
  roundRect(ctx, 480, 520, 320, 40, 10); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = FONT(18, true);
  ctx.fillText('Press R to play again', 640, 546);
  ctx.textAlign = 'left';
}
