import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Share2, Trophy, Frown, Sparkles, PenSquare, ChevronRight, Home } from 'lucide-react';
import Modal from '../ui/Modal.jsx';
import Button from '../ui/Button.jsx';
import Badge from '../ui/Badge.jsx';
import GuessAnalysis from './GuessAnalysis.jsx';
import { buildEmojiGrid } from '../../utils/shareResult';
import { gameService } from '../../services/gameService';

function StatBox({ value, label }) {
  return (
    <div className="flex flex-col items-center">
      <span className="font-display text-2xl font-bold text-ink">{value}</span>
      <span className="text-[11px] leading-tight text-ink/50">{label}</span>
    </div>
  );
}

function DistributionBars({ distribution, maxAttempts, highlightRow }) {
  const counts = Array.from({ length: maxAttempts }, (_, i) => distribution[i + 1] || 0);
  const maxCount = Math.max(1, ...counts);

  return (
    <div className="space-y-1">
      {counts.map((count, i) => {
        const row = i + 1;
        const pct = count > 0 ? Math.max((count / maxCount) * 100, 8) : 0;
        const isHighlighted = highlightRow === row;
        return (
          <div key={row} className="flex items-center gap-2">
            <span className="w-3 text-xs font-bold text-ink/60">{row}</span>
            <div className="h-5 flex-1 overflow-hidden rounded bg-ink/5">
              {count > 0 ? (
                <div
                  className={`flex h-full items-center justify-end rounded px-1.5 text-[10px] font-bold text-white ${isHighlighted ? 'bg-correct' : 'bg-ink/30'}`}
                  style={{ width: `${pct}%` }}
                >
                  {count}
                </div>
              ) : (
                <span className="pl-1.5 text-[10px] font-bold leading-5 text-ink/40">0</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function GameOverModal({ open, onClose, game, onPlayAgain, onGoHome, canPlayAgain = true }) {
  const [copied, setCopied] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  const [showAnalysis, setShowAnalysis] = useState(false);

  if (!game) return null;

  const won = game.status === 'won';
  const stats = game.statsUpdate;

  const handleShare = async () => {
    const text = buildEmojiGrid(game);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success('Result copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy to clipboard');
    }
  };

  const handleGoHome = () => {
    onGoHome?.();
    onClose?.();
  };

  const handleViewAnalysis = async () => {
    setShowAnalysis(true);
    if (analysis) return;
    setLoadingAnalysis(true);
    try {
      const data = await gameService.analysis(game.gameId);
      setAnalysis(data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not load analysis');
      setShowAnalysis(false);
    } finally {
      setLoadingAnalysis(false);
    }
  };

  if (showAnalysis) {
    return (
      <Modal open={open} onClose={onClose} title="Guess analysis" maxWidth="max-w-lg">
        <GuessAnalysis analysis={analysis} loading={loadingAnalysis} />
        <Button variant="ghost" size="sm" className="mt-3" onClick={() => setShowAnalysis(false)}>
          &larr; Back
        </Button>
      </Modal>
    );
  }

  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-md">
      <div className="flex flex-col items-center gap-4 text-center">
        <div className={`flex h-14 w-14 items-center justify-center rounded-full ${won ? 'bg-correct/20 text-correct' : 'bg-ink/10 text-ink/50'}`}>
          {won ? <Trophy size={28} /> : <Frown size={28} />}
        </div>
        <h2 className="-mt-1 font-display text-2xl font-bold text-ink">{won ? 'Congratulations!' : 'So close!'}</h2>

        {!won && game.word && (
          <p className="-mt-2 text-sm text-ink/70">
            The word was <span className="font-mono font-bold uppercase text-ink">{game.word}</span>
          </p>
        )}

        {(game.xpEarned != null || game.coinsEarned != null) && (
          <div className="flex flex-wrap justify-center gap-2">
            {game.xpEarned != null && <Badge tone="accent">+{game.xpEarned} XP</Badge>}
            {game.coinsEarned != null && <Badge tone="present">+{game.coinsEarned} coins</Badge>}
          </div>
        )}

        {game.unlockedAchievements?.length > 0 && (
          <div className="w-full rounded-xl bg-accent/10 p-3 text-sm">
            <p className="font-semibold text-ink">New achievement{game.unlockedAchievements.length > 1 ? 's' : ''} unlocked!</p>
            <p className="text-ink/60">{game.unlockedAchievements.join(', ').replace(/_/g, ' ')}</p>
          </div>
        )}

        {stats && (
          <div className="w-full">
            <p className="mb-2 text-left text-xs font-bold uppercase tracking-wide text-ink/40">Statistics</p>
            <div className="grid grid-cols-4 gap-1">
              <StatBox value={stats.gamesPlayed} label="Played" />
              <StatBox value={stats.winPercentage} label="Win %" />
              <StatBox value={stats.currentStreak} label="Current Streak" />
              <StatBox value={stats.highestStreak} label="Max Streak" />
            </div>
          </div>
        )}

        {stats?.guessDistribution && (
          <div className="w-full">
            <p className="mb-2 text-left text-xs font-bold uppercase tracking-wide text-ink/40">Guess Distribution</p>
            <DistributionBars
              distribution={stats.guessDistribution}
              maxAttempts={game.maxAttempts}
              highlightRow={won ? game.guesses.length : null}
            />
          </div>
        )}

        <button
          onClick={handleViewAnalysis}
          className="flex w-full items-center gap-3 rounded-xl bg-ink/5 p-3 text-left transition-colors hover:bg-ink/10"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Sparkles size={18} />
          </span>
          <span className="flex-1">
            <p className="text-sm font-semibold text-ink">How do you compare?</p>
            <p className="text-xs text-ink/50">See a guess-by-guess breakdown of your game.</p>
          </span>
          <ChevronRight size={16} className="shrink-0 text-ink/30" />
        </button>

        <Link
          to="/create-puzzle"
          onClick={onClose}
          className="flex w-full items-center gap-3 rounded-xl bg-ink/5 p-3 text-left transition-colors hover:bg-ink/10"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
            <PenSquare size={18} />
          </span>
          <span className="flex-1">
            <p className="text-sm font-semibold text-ink">Want to make a custom puzzle?</p>
            <p className="text-xs text-ink/50">Create one to share with friends.</p>
          </span>
          <ChevronRight size={16} className="shrink-0 text-ink/30" />
        </Link>

        <div className="flex w-full gap-3">
          <Button variant="outline" onClick={handleGoHome} aria-label="Back to mode selection">
            <Home size={16} />
          </Button>
          <Button variant="outline" className="flex-1" onClick={handleShare}>
            <Share2 size={16} /> {copied ? 'Copied!' : 'Share'}
          </Button>
          {canPlayAgain && (
            <Button className="flex-1" onClick={onPlayAgain}>
              Continue
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}
