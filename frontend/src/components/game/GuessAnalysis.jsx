import { motion } from 'framer-motion';
import Badge from '../ui/Badge.jsx';

const RATING_TONE = {
  Genius: 'correct',
  Great: 'correct',
  Good: 'accent',
  Fair: 'default',
  Risky: 'locked',
};

/**
 * WordleBot-style breakdown: an overall 0-100 score plus a per-guess
 * rating based on how much each guess narrowed the remaining candidate
 * words compared to the best any word in the pool could have done.
 */
export default function GuessAnalysis({ analysis, loading }) {
  if (loading) {
    return <div className="animate-pulse rounded-xl bg-ink/10 p-6 text-center text-sm text-ink/50">Crunching your guesses...</div>;
  }
  if (!analysis) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-center gap-4 rounded-xl bg-ink/5 p-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-accent font-display text-xl font-bold text-ink">
          {analysis.overallScore}
        </div>
        <div>
          <p className="font-display font-semibold text-ink">Skill score</p>
          <p className="text-xs text-ink/60">
            {analysis.hintsUsed > 0 ? `Includes a -${analysis.hintsUsed * 8} point penalty for ${analysis.hintsUsed} hint${analysis.hintsUsed > 1 ? 's' : ''} used.` : 'Based on how much each guess narrowed down the answer.'}
          </p>
        </div>
      </div>

      <div className="space-y-2">
        {analysis.perGuess.map((g, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.06 }}
            className="flex items-center justify-between rounded-lg bg-ink/5 px-3 py-2 text-sm"
          >
            <span className="font-mono font-bold uppercase text-ink">{g.guess}</span>
            <span className="text-xs text-ink/50">{g.candidatesBefore} → {g.candidatesAfter} possible words</span>
            <Badge tone={RATING_TONE[g.rating]}>{g.rating}</Badge>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
