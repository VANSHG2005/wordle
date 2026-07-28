const Word = require('../models/Word');
const wordData = require('../data/words');

/**
 * Resolves the active word pool for a difficulty/language pair, preferring
 * admin-managed DB words and falling back to the built-in seed list.
 * Shared by the game engine, the puzzle archive, and the guess-analysis
 * engine so they all reason about the exact same candidate set.
 */
async function getWordPool(difficulty, language = 'en') {
  const dbWords = await Word.find({ difficulty, language, isActive: true }).select('word').lean();
  if (dbWords.length) return dbWords.map((w) => w.word);
  return wordData[difficulty] || [];
}

module.exports = { getWordPool };
