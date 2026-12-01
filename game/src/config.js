// Sprout & Seasons — tuning: crops, seasons, weather, economy.
// Every number here is the game's balance: fast crops pay quick and small,
// slow crops pay late and big, and the moonberry only pays big in Autumn.
export const CROPS = {
  radish: {
    id: 'radish', name: 'Radish', key: '1', cost: 2, growDays: 1,
    yieldCoins: 6, score: 10, color: '#e2543e', leaf: '#3f9e4d',
    blurb: 'Fast & cheap — 1 day',
  },
  sunflower: {
    id: 'sunflower', name: 'Sunflower', key: '2', cost: 5, growDays: 2,
    yieldCoins: 16, score: 30, color: '#f2b705', leaf: '#2f7d32',
    blurb: 'Tall & sunny — 2 days',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Pumpkin', key: '3', cost: 10, growDays: 3,
    yieldCoins: 40, score: 80, color: '#ef7d1a', leaf: '#1f6b2a',
    blurb: 'Slow & rich — 3 days',
  },
  moonberry: {
    id: 'moonberry', name: 'Moonberry', key: '4', cost: 8, growDays: 2,
    yieldCoins: 12, score: 40, color: '#8b6fd8', leaf: '#5a3fa0',
    blurb: 'Autumn bonus: 60c +150',
    seasonBonus: { season: 'Autumn', yieldCoins: 60, score: 150 },
  },
};
export const CROP_ORDER = ['radish', 'sunflower', 'pumpkin', 'moonberry'];

export const SEASONS = [
  { name: 'Spring', days: 4, color: '#7ec850', sky: '#bfe8a8' },
  { name: 'Summer', days: 4, color: '#f2c14e', sky: '#ffe9a8' },
  { name: 'Autumn', days: 4, color: '#e08a3c', sky: '#f6c98f' },
  { name: 'Winter', days: 4, color: '#7fb3d5', sky: '#cfe4f2' },
];
export const DAYS_PER_SEASON = 4;
export const TOTAL_DAYS = 16;
export const DAY_SECONDS = 45;

export const WEATHERS = {
  sunny: { name: 'Sunny', rain: false, drain: 0, storm: false },
  rain: { name: 'Rain', rain: true, drain: 0, storm: false },
  drought: { name: 'Drought', rain: false, drain: 25, storm: false },
  storm: { name: 'Storm', rain: true, drain: 0, storm: true },
};

export const GRID_COLS = 6;
export const GRID_ROWS = 4;
export const START_COINS = 20;
export const START_WATER = 100;
export const WATER_PER_PLOT = 15;
export const WATER_RAIN_REFILL = 40;
export const FERTILITY_HARVEST_COST = 25;
export const FERTILITY_LOW = 40;
export const COMPOST_COST = 4;
export const START_HEARTS = 3;
export const PEST_SQUASH_SCORE = 2;
export const PEST_DAY_END_HEARTS = 3; // pests left at day end >= this -> lose a heart
