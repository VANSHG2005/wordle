import { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { Calendar, Infinity as InfinityIcon, Dumbbell, Timer, Skull, Trophy, Archive as ArchiveIcon, Check } from 'lucide-react';
import { useGame } from '../hooks/useGame';
import { useKeyboardInput } from '../hooks/useKeyboardInput';
import { gameService } from '../services/gameService';
import GameBoard from '../components/game/GameBoard.jsx';
import Keyboard from '../components/game/Keyboard.jsx';
import GameOverModal from '../components/game/GameOverModal.jsx';
import Confetti from '../components/game/Confetti.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Modal from '../components/ui/Modal.jsx';
import Badge from '../components/ui/Badge.jsx';

const MODES = [
  { key: 'daily', label: 'Daily Word', icon: Calendar, desc: 'One word, once a day, same for everyone.' },
  { key: 'unlimited', label: 'Unlimited', icon: InfinityIcon, desc: 'Play as many rounds as you want.' },
  { key: 'practice', label: 'Practice', icon: Dumbbell, desc: 'Pick a difficulty and sharpen your skills.' },
  { key: 'timed', label: 'Timed', icon: Timer, desc: 'Beat the clock before time runs out.' },
  { key: 'survival', label: 'Survival', icon: Skull, desc: 'Keep winning - one loss ends the run.' },
];

const DIFFICULTIES = [
  { key: 'easy', label: 'Easy (4 letters)' },
  { key: 'normal', label: 'Normal (5 letters)' },
  { key: 'hard', label: 'Hard (6 letters)' },
  { key: 'expert', label: 'Expert (7 letters)' },
];

const TIME_LIMITS = [60, 90, 120];

function ArchivePicker({ open, onClose, onPick }) {
  const [dates, setDates] = useState(null);

  useEffect(() => {
    if (open) gameService.archiveDates().then(setDates).catch(() => setDates([]));
  }, [open]);

  return (
    <Modal open={open} onClose={onClose} title="Puzzle archive">
      <div className="max-h-96 space-y-1 overflow-y-auto">
        {dates == null ? (
          <p className="py-6 text-center text-sm text-ink/50">Loading past puzzles...</p>
        ) : (
          dates.map((d) => (
            <button
              key={d.date}
              disabled={d.status != null}
              onClick={() => onPick(d.date)}
              className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-ink/5 disabled:cursor-default disabled:opacity-50"
            >
              <span className="text-ink">{new Date(d.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
              {d.status === 'won' && <Badge tone="correct"><Check size={12} className="mr-1 inline" />Solved</Badge>}
              {d.status === 'lost' && <Badge>Attempted</Badge>}
            </button>
          ))
        )}
      </div>
    </Modal>
  );
}

export default function Play() {
  const game = useGame();
  const [difficulty, setDifficulty] = useState('normal');
  const [timeLimit, setTimeLimit] = useState(60);
  const [dailyStatus, setDailyStatus] = useState(null);
  const [showGameOver, setShowGameOver] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [shakeRow, setShakeRow] = useState(false);
  const [showArchivePicker, setShowArchivePicker] = useState(false);

  useEffect(() => {
    gameService.dailyStatus().then(setDailyStatus).catch(() => {});
  }, []);

  useEffect(() => {
    if (game.status === 'won' || game.status === 'lost') {
      setShowGameOver(true);
      if (game.status === 'won') {
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 3000);
      }
    }
  }, [game.status]);

  const handleStart = async (mode) => {
    if (mode === 'daily' && dailyStatus?.playedToday) {
      toast.error("You've already played today's word");
      return;
    }
    setShowGameOver(false);
    await game.startGame(mode, difficulty, mode === 'timed' ? timeLimit : null).catch(() => {});
  };

  const handleArchiveClick = () => {
    setShowArchivePicker(true);
  };

  const handlePickArchiveDate = async (date) => {
    setShowArchivePicker(false);
    setShowGameOver(false);
    await game.startArchiveGame(date).catch(() => {});
  };

  const handleEnter = useCallback(async () => {
    try {
      await game.submitGuess();
    } catch {
      setShakeRow(true);
      setTimeout(() => setShakeRow(false), 500);
    }
  }, [game.submitGuess]);

  useKeyboardInput({
    onLetter: game.addLetter,
    onBackspace: game.removeLetter,
    onEnter: handleEnter,
    enabled: game.status === 'in-progress',
  });

  const handlePlayAgain = async () => {
    setShowGameOver(false);
    if (game.mode === 'survival' && game.status === 'won') {
      await game.continueSurvival();
    } else if (game.mode === 'daily' || game.mode === 'archive') {
      game.resetGame();
      gameService.dailyStatus().then(setDailyStatus).catch(() => {});
    } else if (game.mode === 'custom') {
      game.resetGame();
    } else {
      await game.startGame(game.mode, game.difficulty, game.timeLimitSeconds);
    }
  };

  const handleBackToModes = () => {
    game.resetGame();
  };

  // --- Mode selection screen ---
  if (game.status === 'idle') {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <h1 className="mb-2 font-display text-3xl font-bold text-ink">Choose a mode</h1>
        <p className="mb-8 text-ink/60">Pick how you want to play today.</p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {MODES.map((m) => (
            <Card key={m.key} className="p-5">
              <div className="mb-3 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/15 text-accent">
                  <m.icon size={20} />
                </span>
                <div>
                  <h3 className="font-display font-semibold text-ink">{m.label}</h3>
                  {m.key === 'daily' && dailyStatus?.playedToday && (
                    <span className="text-xs font-semibold text-correct">Played today ✓</span>
                  )}
                </div>
              </div>
              <p className="mb-4 text-sm text-ink/60">{m.desc}</p>

              {m.key === 'practice' && (
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="mb-3 w-full rounded-lg border border-ink/15 bg-bg px-3 py-2 text-sm text-ink"
                >
                  {DIFFICULTIES.map((d) => (
                    <option key={d.key} value={d.key}>{d.label}</option>
                  ))}
                </select>
              )}

              {m.key === 'timed' && (
                <select
                  value={timeLimit}
                  onChange={(e) => setTimeLimit(Number(e.target.value))}
                  className="mb-3 w-full rounded-lg border border-ink/15 bg-bg px-3 py-2 text-sm text-ink"
                >
                  {TIME_LIMITS.map((t) => (
                    <option key={t} value={t}>{t} seconds</option>
                  ))}
                </select>
              )}

              <Button
                className="w-full"
                variant={m.key === 'daily' && dailyStatus?.playedToday ? 'ghost' : 'primary'}
                disabled={m.key === 'daily' && dailyStatus?.playedToday}
                onClick={() => handleStart(m.key)}
              >
                Play
              </Button>
            </Card>
          ))}

          {/* Puzzle archive */}
          <Card className="p-5">
            <div className="mb-3 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/15 text-accent">
                <ArchiveIcon size={20} />
              </span>
              <div>
                <h3 className="font-display font-semibold text-ink">Puzzle Archive</h3>
              </div>
            </div>
            <p className="mb-4 text-sm text-ink/60">Replay any of the last 60 daily words.</p>
            <Button className="w-full" onClick={handleArchiveClick}>Browse archive</Button>
          </Card>
        </div>

        <ArchivePicker open={showArchivePicker} onClose={() => setShowArchivePicker(false)} onPick={handlePickArchiveDate} />
      </div>
    );
  }

  // --- Active game screen ---
  return (
    <div className="mx-auto flex h-[calc(100dvh-4rem)] max-w-3xl flex-col items-center gap-1 overflow-hidden px-3 py-2">
      {showConfetti && <Confetti />}

      <div className="flex w-full shrink-0 items-center justify-between">
        <button onClick={handleBackToModes} className="text-sm font-medium text-ink/60 hover:text-ink">
          &larr; Change mode
        </button>
        <div className="flex items-center gap-3">
          {game.mode === 'survival' && (
            <span className="flex items-center gap-1 text-sm font-semibold text-accent">
              <Trophy size={14} /> Round {game.survivalRound} · {game.survivalScore} won
            </span>
          )}
          {game.mode === 'archive' && game.archiveDate && (
            <Badge tone="accent">{new Date(game.archiveDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</Badge>
          )}
          {game.timeLimitSeconds != null && (
            <span className={`font-mono text-sm font-bold ${game.timeRemaining <= 10 ? 'text-red-500' : 'text-ink'}`}>
              {String(Math.floor(game.timeRemaining / 60)).padStart(2, '0')}:{String(game.timeRemaining % 60).padStart(2, '0')}
            </span>
          )}
        </div>
      </div>

      {game.mode === 'custom' && game.clue && (
        <p className="shrink-0 truncate rounded-xl bg-accent/10 px-4 py-1.5 text-center text-sm italic text-ink">&ldquo;{game.clue}&rdquo;</p>
      )}

      <div className="flex min-h-0 flex-1 items-center justify-center">
        <GameBoard
          guesses={game.guesses}
          currentGuess={game.currentGuess}
          wordLength={game.wordLength}
          maxAttempts={game.maxAttempts}
          shakeRow={shakeRow}
        />
      </div>

      <div className="w-full shrink-0">
        <Keyboard
          keyboardStatus={game.keyboardStatus}
          onLetter={game.addLetter}
          onEnter={handleEnter}
          onBackspace={game.removeLetter}
          disabled={game.status !== 'in-progress'}
        />
      </div>

      <GameOverModal
        open={showGameOver}
        onClose={() => setShowGameOver(false)}
        game={game}
        onPlayAgain={handlePlayAgain}
        onGoHome={handleBackToModes}
        canPlayAgain={!['daily', 'archive'].includes(game.mode)}
      />
    </div>
  );
}
