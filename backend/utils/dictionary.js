const dictionaryData = require('../data/dictionary');

// Built once at startup: a Set per word length for O(1) validation lookups,
// rather than scanning an array of thousands of words on every guess.
const DICTIONARY_SETS = Object.fromEntries(
  Object.entries(dictionaryData).map(([length, words]) => [length, new Set(words)])
);

/**
 * Checks whether a guess is a real dictionary word of the expected length.
 * Only English has a populated dictionary right now (see data/dictionary.js);
 * other languages fall back to "accept anything of the right length" rather
 * than incorrectly rejecting valid words in a language we haven't seeded yet.
 */
function isValidDictionaryWord(word, language = 'en') {
  if (!word) return false;
  const normalized = word.toLowerCase();
  if (language !== 'en') return true;
  const set = DICTIONARY_SETS[String(normalized.length)];
  if (!set) return false; // no dictionary bucket for this length at all
  return set.has(normalized);
}

module.exports = { isValidDictionaryWord };
