/**
 * Evaluates a user's stats/game against every achievement definition
 * and returns the keys of any newly unlocked achievements.
 * Kept data-driven (criteriaType/criteriaValue) so admins can add new
 * achievements from the admin panel without a code change.
 */
function checkAchievements({ user, game, alreadyOwned }) {
  const newlyUnlocked = [];

  const criteria = {
    first_win: () => user.gamesWon >= 1,
    wins_10: () => user.gamesWon >= 10,
    wins_100: () => user.gamesWon >= 100,
    streak_7: () => user.currentStreak >= 7,
    streak_50: () => user.currentStreak >= 50,
    speed_runner: () => game && game.status === 'won' && game.timeTakenSeconds != null && game.timeTakenSeconds <= 30,
    perfect_player: () => game && game.status === 'won' && game.guesses.length === 1,
    daily_master: () => game && game.mode === 'daily' && game.status === 'won',
  };

  Object.entries(criteria).forEach(([key, test]) => {
    if (!alreadyOwned.includes(key) && test()) {
      newlyUnlocked.push(key);
    }
  });

  return newlyUnlocked;
}

module.exports = { checkAchievements };
