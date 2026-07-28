const { evaluateGuess } = require('./wordEngine');

const patternKey = (evaluation) => evaluation.map((t) => t.status).join('');

/**
 * Given a candidate pool and a hypothetical guess word, partitions the
 * pool by the feedback pattern that guess would produce against each
 * candidate. Returns bucket sizes, used to estimate how much a guess
 * narrows down the possibilities (the same core idea WordleBot-style
 * tools use, simplified to a pool-relative information score rather
 * than a full solved-game tree search).
 */
function partitionByGuess(guessWord, candidates) {
  const buckets = new Map();
  for (const candidate of candidates) {
    const key = patternKey(evaluateGuess(guessWord, candidate));
    buckets.set(key, (buckets.get(key) || 0) + 1);
  }
  return [...buckets.values()];
}

function averageRemaining(bucketSizes, total) {
  // Expected remaining-candidates count if this guess is played, weighted
  // by how likely each resulting bucket is (bucket size / total).
  return bucketSizes.reduce((sum, size) => sum + (size / total) * size, 0);
}

/**
 * Rates a completed game's guesses against the full word pool for its
 * difficulty/language, the same pool the server drew the answer from.
 * Each guess gets a 0-100 score based on how much it narrowed the
 * remaining-candidates set compared to the best a probe word from the
 * pool could have done; the overall score averages those, penalized
 * for hint usage.
 */
function analyzeGame({ guesses, answer, wordPool, hintsUsed = 0 }) {
  const wordLength = answer.length;
  let candidates = wordPool.filter((w) => w.length === wordLength);
  if (!candidates.includes(answer)) candidates = [...candidates, answer];

  const perGuess = [];

  for (const g of guesses) {
    const before = candidates.length;

    // Benchmark: best average-case narrowing any word in the pool could
    // achieve against the current candidate set.
    let bestAvgRemaining = before;
    for (const probe of wordPool) {
      if (probe.length !== wordLength) continue;
      const buckets = partitionByGuess(probe, candidates);
      const avg = averageRemaining(buckets, before);
      if (avg < bestAvgRemaining) bestAvgRemaining = avg;
    }

    // Actual outcome: filter candidates down using the guess's real
    // stored feedback pattern (so this matches exactly what the player saw).
    const actualKey = g.result.map((t) => t.status).join('');
    candidates = candidates.filter((c) => patternKey(evaluateGuess(g.guess, c)) === actualKey);
    const after = Math.max(1, candidates.length);

    const infoGain = Math.log2(before / after);
    const maxInfoGain = Math.log2(before / Math.max(1, bestAvgRemaining));
    let score = maxInfoGain > 0 ? Math.round((infoGain / maxInfoGain) * 100) : 100;
    score = Math.max(0, Math.min(100, score));

    let rating = 'Risky';
    if (score >= 90) rating = 'Genius';
    else if (score >= 70) rating = 'Great';
    else if (score >= 45) rating = 'Good';
    else if (score >= 20) rating = 'Fair';

    perGuess.push({
      guess: g.guess,
      candidatesBefore: before,
      candidatesAfter: candidates.length,
      score,
      rating,
    });
  }

  const avgScore = perGuess.length ? perGuess.reduce((s, g) => s + g.score, 0) / perGuess.length : 0;
  const hintPenalty = hintsUsed * 8;
  const overallScore = Math.max(0, Math.min(100, Math.round(avgScore - hintPenalty)));

  return { perGuess, overallScore, hintsUsed };
}

module.exports = { analyzeGame };
