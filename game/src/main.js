// Sprout & Seasons — the loop: clock, day timer, particles, render.
// Exposes window.__game so a playtest driver can read the live state.
import { newGame, updateParticles } from './state.js';
import { tickDay } from './world.js';
import { render, W, H } from './render.js';
import { bindInput } from './input.js';
import { buildShotGame } from './shots.js';
import { SoundBank } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || '20261202') || 20261202;

const sounds = new SoundBank();
let game = shot ? buildShotGame(shot, seed) : newGame(seed);

window.__game = game;
window.__restartGame = () => {
  // Mutate the same object the input handlers captured; never rebind.
  const fresh = newGame(seed);
  fresh.state = 'play';
  for (const k of Object.keys(game)) delete game[k];
  Object.assign(game, fresh);
  window.__game = game;
};

bindInput(canvas, game, sounds);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  game.elapsed += dt;
  if (game.state === 'play') tickDay(game, dt, sounds);
  updateParticles(game, dt);
  // Flash decay on storm-bruised plots.
  for (const plot of game.plots) if (plot.flash > 0) plot.flash = Math.max(0, plot.flash - dt);
  render(ctx, game);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
