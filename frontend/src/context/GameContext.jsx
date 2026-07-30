import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { gameService } from '../services/gameService';
import { customPuzzleService } from '../services/customPuzzleService';
import { AuthContext } from './AuthContext.jsx';

export const GameContext = createContext(null);

const STATUS_RANK = { absent: 0, present: 1, correct: 2 };

/**
 * Merges a new tile-status finding into the running per-letter keyboard
 * status map, never downgrading a letter that's already known "correct".
 */
function mergeKeyboardStatus(prevMap, evaluation) {
  const next = { ...prevMap };
  evaluation.forEach(({ letter, status }) => {
    const existingRank = STATUS_RANK[next[letter]] ?? -1;
    if (STATUS_RANK[status] > existingRank) next[letter] = status;
  });
  return next;
}

const initialState = {
  gameId: null,
  mode: null,
  difficulty: 'normal',
  wordLength: 5,
  maxAttempts: 6,
  guesses: [],
  currentGuess: '',
  status: 'idle', // idle | in-progress | won | lost
  keyboardStatus: {},
  timeLimitSeconds: null,
  timeRemaining: null,
  xpEarned: null,
  coinsEarned: null,
  unlockedAchievements: [],
  statsUpdate: null,
  word: null, // only populated once the game ends
  survivalRound: 1,
  survivalScore: 0,
  loading: false,
  // Archive / custom-puzzle extras
  archiveDate: null, // set for mode: 'archive'
  clue: null, // set for mode: 'custom'
  puzzleCode: null, // set for mode: 'custom'
};

export function GameProvider({ children }) {
  const [state, setState] = useState(initialState);
  const timerRef = useRef(null);
  const authCtx = useContext(AuthContext);

  // Mirrors `state` so stable (empty-dependency) callbacks like
  // submitGuess can always read the latest values without
  // needing to be recreated on every state change.
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Every time a game ends, the server returns the user's fresh coins/XP/
  // level/streak in statsUpdate. Push that into AuthContext immediately so
  // the navbar coin count, profile, etc. update right away instead of only
  // reflecting the change after a full page reload (which was re-fetching
  // the profile from scratch).
  useEffect(() => {
    if (state.statsUpdate) {
      authCtx?.updateUserLocally(state.statsUpdate);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.statsUpdate]);

  const clearTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => () => clearTimer(), []);

  /**
   * Populates local game state from any "start a game" API response -
   * normal start, archive start, or a shared custom puzzle start all
   * return the same core shape, so this one function drives all three.
   */
  const applyStartedGame = useCallback((game, extra = {}) => {
    clearTimer();
    setState((s) => ({
      ...initialState,
      gameId: game.id,
      mode: game.mode,
      difficulty: game.difficulty,
      wordLength: game.wordLength,
      maxAttempts: game.maxAttempts,
      guesses: game.guesses || [],
      status: game.status === 'in-progress' ? 'in-progress' : game.status,
      timeLimitSeconds: game.timeLimitSeconds,
      timeRemaining: game.timeLimitSeconds,
      archiveDate: game.archiveDate || null,
      clue: game.clue || null,
      puzzleCode: game.puzzleCode || null,
      survivalRound: extra.keepSurvival ? s.survivalRound : 1,
      survivalScore: extra.keepSurvival ? s.survivalScore : 0,
      loading: false,
    }));

    if (game.timeLimitSeconds) {
      timerRef.current = setInterval(() => {
        setState((s) => {
          if (s.timeRemaining <= 1) {
            clearTimer();
            // Fire-and-update: tell the server this game timed out so
            // XP/stats/achievements are recorded exactly like any other
            // loss, instead of only flipping status locally.
            gameService
              .forfeit(game.id)
              .then((res) => {
                setState((prev) => ({
                  ...prev,
                  status: 'lost',
                  timeRemaining: 0,
                  word: res.word || prev.word,
                  xpEarned: res.xpEarned ?? prev.xpEarned,
                  coinsEarned: res.coinsEarned ?? prev.coinsEarned,
                  unlockedAchievements: res.unlockedAchievements?.length ? res.unlockedAchievements : prev.unlockedAchievements,
                  statsUpdate: res.statsUpdate || prev.statsUpdate,
                }));
              })
              .catch(() => {
                // Even if the forfeit call fails (e.g. offline), keep the
                // local game over so the player isn't stuck on a dead clock.
              });
            return { ...s, timeRemaining: 0, status: s.status === 'in-progress' ? 'lost' : s.status };
          }
          return { ...s, timeRemaining: s.timeRemaining - 1 };
        });
      }, 1000);
    }
  }, []);

  const startGame = useCallback(async (mode, difficulty = 'normal', timeLimitSeconds = null, { keepSurvival = false } = {}) => {
    setState((s) => ({ ...s, loading: true }));
    try {
      const { game } = await gameService.start(mode, difficulty, timeLimitSeconds);
      applyStartedGame(game, { keepSurvival });
      return game;
    } catch (err) {
      setState((s) => ({ ...s, loading: false }));
      toast.error(err.response?.data?.message || 'Could not start game');
      throw err;
    }
  }, [applyStartedGame]);

  const startArchiveGame = useCallback(async (date) => {
    setState((s) => ({ ...s, loading: true }));
    try {
      const res = await gameService.startArchive(date);
      if (!res.success) {
        setState((s) => ({ ...s, loading: false }));
        toast.error(res.message || 'Could not start that archive puzzle');
        return null;
      }
      applyStartedGame(res.game);
      return res.game;
    } catch (err) {
      setState((s) => ({ ...s, loading: false }));
      toast.error(err.response?.data?.message || 'Could not start archive puzzle');
      throw err;
    }
  }, [applyStartedGame]);

  const startCustomGame = useCallback(async (code) => {
    setState((s) => ({ ...s, loading: true }));
    try {
      const game = await customPuzzleService.start(code);
      applyStartedGame(game);
      return game;
    } catch (err) {
      setState((s) => ({ ...s, loading: false }));
      toast.error(err.response?.data?.message || 'Could not find that puzzle');
      throw err;
    }
  }, [applyStartedGame]);

  const addLetter = useCallback((letter) => {
    setState((s) => {
      if (s.status !== 'in-progress' || s.currentGuess.length >= s.wordLength) return s;
      return { ...s, currentGuess: s.currentGuess + letter.toLowerCase() };
    });
  }, []);

  const removeLetter = useCallback(() => {
    setState((s) => ({ ...s, currentGuess: s.currentGuess.slice(0, -1) }));
  }, []);

  const submitGuess = useCallback(async () => {
    const snapshot = stateRef.current;
    if (!snapshot || snapshot.status !== 'in-progress') return;
    if (snapshot.currentGuess.length !== snapshot.wordLength) {
      toast.error(`Word must be ${snapshot.wordLength} letters`);
      return;
    }

    try {
      const res = await gameService.guess(snapshot.gameId, snapshot.currentGuess);
      setState((s) => ({
        ...s,
        guesses: [...s.guesses, { guess: snapshot.currentGuess, result: res.result }],
        keyboardStatus: mergeKeyboardStatus(s.keyboardStatus, res.result),
        currentGuess: '',
        status: res.status,
        word: res.word || s.word,
        xpEarned: res.xpEarned ?? s.xpEarned,
        coinsEarned: res.coinsEarned ?? s.coinsEarned,
        unlockedAchievements: res.unlockedAchievements?.length ? res.unlockedAchievements : s.unlockedAchievements,
        statsUpdate: res.statsUpdate || s.statsUpdate,
        survivalScore: res.status === 'won' && s.mode === 'survival' ? s.survivalScore + 1 : s.survivalScore,
      }));
      if (res.status !== 'in-progress') clearTimer();
      return res;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid guess');
      throw err;
    }
  }, []);

  const continueSurvival = useCallback(async () => {
    const snapshot = stateRef.current;
    if (!snapshot) return;
    await startGame('survival', snapshot.difficulty, null, { keepSurvival: true });
    setState((s) => ({ ...s, survivalRound: s.survivalRound + 1 }));
  }, [startGame]);

  const resetGame = useCallback(() => {
    clearTimer();
    setState(initialState);
  }, []);

  return (
    <GameContext.Provider
      value={{
        ...state,
        startGame,
        startArchiveGame,
        startCustomGame,
        addLetter,
        removeLetter,
        submitGuess,
        continueSurvival,
        resetGame,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}
