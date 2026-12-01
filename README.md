# Sprout & Seasons — a gardening strategy game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/ray5367/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/ray5367/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

You are the gardener of a small plot through four seasons — 16 days from the first thaw of Spring to the last frost of Winter. Plant radishes for quick coins or save your plots for pumpkins that pay late and big; moonberries pay five times their worth, but only if you harvest them in Autumn. Water carries between days, soil wears out with every harvest, rain waters for free, drought drains the tank, and storms bruise your crops. Aphids and slugs creep in from day two — squash them before the day ends, or lose a heart.

## How to run

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. The game is plain static files under `game/` — no build step, no network request, all sound synthesized live with WebAudio, all art drawn in code.

## Controls

- **Mouse:** click a plot to plant / water / harvest; click a pest to squash it; click a seed card to select it; click End Day
- **Keyboard:** 1–4 select a seed, WASD / arrows move the gardener, Space waters, H harvests, C composts, N ends the day, Enter starts / acts, P pauses, R restarts, M mutes

## The loop

Plant → water → grow → harvest. A crop only grows on a day it was watered. Harvesting costs the plot 25% fertility — below 40% yields halve, so compost (4 coins) to restore rich soil. Each day lasts 45 seconds or ends early with N. Survive all 16 days, or lose all 3 hearts to the pests.

## Screenshots

The four renders in `screenshots/` are real frames of this game's own code, taken in headless Chrome from deterministic states: `?shot=start`, `?shot=play`, `?shot=season`, and `?shot=end` (each with `&seed=1`). The first by name is the cover.

Built for the [make.fun](https://make.fun/) best-gardening-game bounty.
