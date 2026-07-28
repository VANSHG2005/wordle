/**
 * XP / level progression.
 * requirement(level) = 100 * level  (Level 1 -> 100xp, Level 2 -> +200xp, ...)
 */
function xpRequiredForLevel(level) {
  return 100 * level;
}

function getLevelFromXP(totalXP) {
  let level = 0;
  let remaining = totalXP;
  while (remaining >= xpRequiredForLevel(level + 1)) {
    remaining -= xpRequiredForLevel(level + 1);
    level += 1;
  }
  return level;
}

function getLevelProgress(totalXP) {
  const level = getLevelFromXP(totalXP);
  let consumed = 0;
  for (let l = 1; l <= level; l++) consumed += xpRequiredForLevel(l);
  const currentLevelXP = totalXP - consumed;
  const nextLevelXP = xpRequiredForLevel(level + 1);
  return { level, currentLevelXP, nextLevelXP, percent: Math.round((currentLevelXP / nextLevelXP) * 100) };
}

const MODE_BASE_XP = {
  daily: 40,
  unlimited: 20,
  practice: 20,
  timed: 30,
  survival: 25,
  archive: 15, // replaying an old puzzle is worth less than a fresh one
  custom: 20,
};

function calculateXP({ mode, won, attemptsUsed, maxAttempts, hintsUsed }) {
  if (!won) return 5;
  const base = MODE_BASE_XP[mode] || 20;
  const efficiencyBonus = Math.max(0, (maxAttempts - attemptsUsed)) * 4;
  const hintPenalty = hintsUsed * 5;
  return Math.max(10, base + efficiencyBonus - hintPenalty);
}

function calculateCoins({ won, attemptsUsed, maxAttempts, hintsUsed }) {
  if (!won) return 1;
  const base = 10;
  const efficiencyBonus = Math.max(0, (maxAttempts - attemptsUsed)) * 2;
  const hintPenalty = hintsUsed * 2;
  return Math.max(2, base + efficiencyBonus - hintPenalty);
}

module.exports = { getLevelFromXP, getLevelProgress, calculateXP, calculateCoins, xpRequiredForLevel };
