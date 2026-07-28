/**
 * Seeds the database with:
 *  - Word lists (from data/words.js) for every difficulty
 *  - Achievement definitions
 *  - Store items (themes, skins, frames, effects)
 *  - Theme definitions
 *  - One admin account (from ADMIN_EMAIL / ADMIN_PASSWORD in .env)
 *  - A few sample regular users with randomized stats, for a non-empty leaderboard
 *
 * Run with: npm run seed  (from the backend/ directory)
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');

const User = require('../models/User');
const Word = require('../models/Word');
const Achievement = require('../models/Achievement');
const StoreItem = require('../models/StoreItem');
const Theme = require('../models/Theme');
const CustomPuzzle = require('../models/CustomPuzzle');

const wordData = require('../data/words');

const LENGTH_MAP = { easy: 4, normal: 5, hard: 6, expert: 7 };

const achievements = [
  { key: 'first_win', title: 'First Win', description: 'Win your first game', icon: 'trophy', criteriaType: 'wins', criteriaValue: 1, xpReward: 20, coinReward: 20 },
  { key: 'wins_10', title: '10 Wins', description: 'Win 10 games', icon: 'medal', criteriaType: 'wins', criteriaValue: 10, xpReward: 50, coinReward: 50 },
  { key: 'wins_100', title: '100 Wins', description: 'Win 100 games', icon: 'crown', criteriaType: 'wins', criteriaValue: 100, xpReward: 300, coinReward: 300 },
  { key: 'streak_7', title: '7-Day Streak', description: 'Reach a 7-game win streak', icon: 'flame', criteriaType: 'streak', criteriaValue: 7, xpReward: 70, coinReward: 70 },
  { key: 'streak_50', title: '50-Day Streak', description: 'Reach a 50-game win streak', icon: 'flame', criteriaType: 'streak', criteriaValue: 50, xpReward: 500, coinReward: 500 },
  { key: 'speed_runner', title: 'Speed Runner', description: 'Win a game in under 30 seconds', icon: 'zap', criteriaType: 'custom', xpReward: 60, coinReward: 60 },
  { key: 'perfect_player', title: 'Perfect Player', description: 'Win in a single guess', icon: 'star', criteriaType: 'custom', xpReward: 200, coinReward: 200 },
  { key: 'daily_master', title: 'Daily Master', description: 'Win the daily word challenge', icon: 'calendar-check', criteriaType: 'custom', xpReward: 40, coinReward: 40 },
];

const storeItems = [
  { key: 'theme_cyberpunk', name: 'Cyberpunk Theme', type: 'theme', price: 200, description: 'Neon-drenched high-contrast theme', previewClass: 'preview-cyberpunk' },
  { key: 'theme_forest', name: 'Forest Theme', type: 'theme', price: 150, description: 'Calm greens inspired by woodland', previewClass: 'preview-forest' },
  { key: 'theme_ocean', name: 'Ocean Theme', type: 'theme', price: 150, description: 'Deep blues and sea foam accents', previewClass: 'preview-ocean' },
  { key: 'theme_sunset', name: 'Sunset Theme', type: 'theme', price: 150, description: 'Warm oranges and pinks', previewClass: 'preview-sunset' },
  { key: 'tileskin_wood', name: 'Wooden Tiles', type: 'tileSkin', price: 100, description: 'Tiles rendered with a wood grain texture', previewClass: 'preview-wood' },
  { key: 'tileskin_marble', name: 'Marble Tiles', type: 'tileSkin', price: 120, description: 'Polished marble tile finish', previewClass: 'preview-marble' },
  { key: 'keyboard_neon', name: 'Neon Keyboard', type: 'keyboardSkin', price: 90, description: 'Glowing keycaps for the on-screen keyboard', previewClass: 'preview-kb-neon' },
  { key: 'frame_gold', name: 'Gold Avatar Frame', type: 'avatarFrame', price: 250, description: 'A shimmering gold ring around your avatar', previewClass: 'preview-frame-gold' },
  { key: 'frame_diamond', name: 'Diamond Avatar Frame', type: 'avatarFrame', price: 400, description: 'An elite diamond-encrusted frame', previewClass: 'preview-frame-diamond' },
  { key: 'border_glow', name: 'Glowing Profile Border', type: 'profileBorder', price: 130, description: 'A soft animated glow around your profile card', previewClass: 'preview-border-glow' },
  { key: 'effect_confetti_gold', name: 'Golden Confetti', type: 'victoryEffect', price: 100, description: 'Gold-colored confetti burst on victory', previewClass: 'preview-effect-gold' },
  { key: 'anim_slowmo', name: 'Slow-Mo Reveal', type: 'animation', price: 80, description: 'A slowed-down, dramatic tile reveal animation', previewClass: 'preview-anim-slowmo' },
];

const themes = [
  { key: 'light', name: 'Light', colors: { background: '#FAF7F0', surface: '#FFFFFF', primary: '#1B1F3B', accent: '#F2A93B', text: '#1B1F3B', correct: '#3AA655', present: '#E8B94B', absent: '#8A8A8E' } },
  { key: 'dark', name: 'Dark', colors: { background: '#0F1115', surface: '#1A1D24', primary: '#F2A93B', accent: '#7C6FF2', text: '#F5F3EF', correct: '#3AA655', present: '#E8B94B', absent: '#3A3D46' } },
  { key: 'blue', name: 'Blue', colors: { background: '#0B1E3D', surface: '#122A52', primary: '#8ECBFF', accent: '#FFB454', text: '#E9F2FF', correct: '#3AA655', present: '#E8B94B', absent: '#264066' } },
  { key: 'cyberpunk', name: 'Cyberpunk', colors: { background: '#0A0014', surface: '#170027', primary: '#F71735', accent: '#00F0FF', text: '#F5F0FF', correct: '#00F0FF', present: '#F71735', absent: '#3A2A4D' }, isPremium: true, price: 200 },
  { key: 'neon', name: 'Neon', colors: { background: '#0D0D0D', surface: '#1A1A1A', primary: '#39FF14', accent: '#FF10F0', text: '#FFFFFF', correct: '#39FF14', present: '#FFF01F', absent: '#2E2E2E' }, isPremium: true, price: 180 },
  { key: 'forest', name: 'Forest', colors: { background: '#101F14', surface: '#1B331F', primary: '#8FD19E', accent: '#D9A441', text: '#EAF4EC', correct: '#4C9A5B', present: '#D9A441', absent: '#2C4A32' }, isPremium: true, price: 150 },
  { key: 'ocean', name: 'Ocean', colors: { background: '#04202C', surface: '#0A3646', primary: '#5FD5C4', accent: '#F2A93B', text: '#E7F7F4', correct: '#2FA98C', present: '#F2A93B', absent: '#0F4557' }, isPremium: true, price: 150 },
  { key: 'sunset', name: 'Sunset', colors: { background: '#2B0F1E', surface: '#43152B', primary: '#FF8A5B', accent: '#FFD37A', text: '#FFF1E6', correct: '#4C9A5B', present: '#FFD37A', absent: '#5A2438' }, isPremium: true, price: 150 },
];

const sampleUsers = [
  { username: 'lexi_words', email: 'lexi@example.com', country: 'United States' },
  { username: 'raj_puzzler', email: 'raj@example.com', country: 'India' },
  { username: 'mina_letters', email: 'mina@example.com', country: 'Germany' },
  { username: 'theo_solver', email: 'theo@example.com', country: 'United Kingdom' },
  { username: 'sofia_wordsmith', email: 'sofia@example.com', country: 'Spain' },
];

async function seed() {
  await connectDB();

  console.log('Clearing existing collections...');
  await Promise.all([
    Word.deleteMany({}),
    Achievement.deleteMany({}),
    StoreItem.deleteMany({}),
    Theme.deleteMany({}),
  ]);

  console.log('Seeding words...');
  const wordDocs = [];
  Object.entries(wordData).forEach(([difficulty, words]) => {
    words.forEach((word) => {
      wordDocs.push({ word, length: LENGTH_MAP[difficulty], difficulty, category: 'general', language: 'en', frequency: 1 });
    });
  });
  await Word.insertMany(wordDocs);
  console.log(`  -> ${wordDocs.length} words inserted`);

  console.log('Seeding achievements...');
  await Achievement.insertMany(achievements);

  console.log('Seeding store items...');
  await StoreItem.insertMany(storeItems);

  console.log('Seeding themes...');
  await Theme.insertMany(themes);

  console.log('Seeding admin account...');
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@wordle.local';
  await User.deleteOne({ email: adminEmail });
  await User.create({
    username: 'admin',
    email: adminEmail,
    password: process.env.ADMIN_PASSWORD || 'Admin@12345',
    role: 'admin',
    country: 'Global',
  });
  console.log(`  -> admin login: ${adminEmail} / ${process.env.ADMIN_PASSWORD || 'Admin@12345'}`);

  console.log('Seeding sample users...');
  for (const [index, u] of sampleUsers.entries()) {
    await User.deleteOne({ email: u.email });
    const gamesPlayed = 20 + Math.floor(Math.random() * 80);
    const gamesWon = Math.floor(gamesPlayed * (0.5 + Math.random() * 0.4));
    await User.create({
      ...u,
      password: 'Password@123',
      gamesPlayed,
      gamesWon,
      currentStreak: Math.floor(Math.random() * 10),
      highestStreak: Math.floor(Math.random() * 30),
      xp: Math.floor(Math.random() * 3000),
      coins: 100 + Math.floor(Math.random() * 500),
      totalGuesses: gamesWon * 4,
    });
  }
  console.log(`  -> ${sampleUsers.length} sample users seeded (password: Password@123)`);

  console.log('Seeding a sample custom puzzle...');
  await CustomPuzzle.deleteMany({});
  const demoUser = await User.findOne({ email: 'lexi@example.com' });
  if (demoUser) {
    await CustomPuzzle.create({
      creator: demoUser._id,
      word: 'crane',
      wordLength: 5,
      clue: 'A demo puzzle - try sharing your own from the Puzzles page!',
      code: 'DEMO01',
      language: 'en',
    });
    console.log('  -> sample puzzle available at /puzzle/DEMO01');
  }

  console.log('Seed complete.');
  await mongoose.connection.close();
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
