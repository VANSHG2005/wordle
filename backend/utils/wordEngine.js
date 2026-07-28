/**
 * Core Wordle evaluation algorithm.
 * Correctly handles repeated letters using a two-pass approach:
 *   Pass 1: mark exact position matches ("correct") and consume them
 *           from a working copy of the answer.
 *   Pass 2: for remaining letters, mark "present" only as many times
 *           as that letter still remains unconsumed in the answer.
 */
function evaluateGuess(guess, answer) {
  const g = guess.toLowerCase().split('');
  const a = answer.toLowerCase().split('');
  const result = new Array(g.length).fill('absent');
  const remaining = [...a];

  for (let i = 0; i < g.length; i++) {
    if (g[i] === a[i]) {
      result[i] = 'correct';
      remaining[i] = null;
    }
  }

  for (let i = 0; i < g.length; i++) {
    if (result[i] === 'correct') continue;
    const idx = remaining.indexOf(g[i]);
    if (idx !== -1) {
      result[i] = 'present';
      remaining[idx] = null;
    }
  }

  return g.map((letter, i) => ({ letter, status: result[i] }));
}

function isWinningGuess(evaluation) {
  return evaluation.every((tile) => tile.status === 'correct');
}

/**
 * Deterministically picks the "word of the day" so every player gets
 * the same word without needing a persisted daily-word document.
 */
function getDailyWord(wordList, date = new Date()) {
  const dayString = date.toISOString().slice(0, 10);
  let seed = 0;
  for (let i = 0; i < dayString.length; i++) {
    seed = (seed * 31 + dayString.charCodeAt(i)) >>> 0;
  }
  const sorted = [...wordList].sort();
  const index = seed % sorted.length;
  return sorted[index];
}

function getRandomWord(wordList) {
  return wordList[Math.floor(Math.random() * wordList.length)];
}

/**
 * Picks a random word while avoiding a set of recently-played words for
 * this user/mode/difficulty, so back-to-back rounds (especially Survival,
 * which plays many rounds in quick succession) don't repeat the same word.
 * Falls back to the full pool if avoiding recent words would leave nothing
 * to choose from (e.g. a very small custom word pool).
 */
function getRandomWordAvoidingRecent(wordList, recentWords = []) {
  const recentSet = recentWords instanceof Set ? recentWords : new Set(recentWords);
  const candidates = wordList.filter((w) => !recentSet.has(w));
  const pool = candidates.length ? candidates : wordList;
  return pool[Math.floor(Math.random() * pool.length)];
}

module.exports = { evaluateGuess, isWinningGuess, getDailyWord, getRandomWord, getRandomWordAvoidingRecent };
