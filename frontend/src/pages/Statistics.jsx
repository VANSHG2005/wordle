import { useEffect, useState } from 'react';
import { BarChart3, Flame, Percent, Zap } from 'lucide-react';
import { gameService } from '../services/gameService';
import Card from '../components/ui/Card.jsx';
import PageSkeleton from '../components/ui/PageSkeleton.jsx';
import { GuessDistributionChart, WinLossDoughnut } from '../components/charts/StatsCharts.jsx';

const StatBox = ({ icon: Icon, label, value }) => (
  <Card className="flex flex-col items-center gap-1 p-5 text-center">
    <Icon className="mb-1 text-accent" size={22} />
    <span className="font-display text-2xl font-bold text-ink">{value}</span>
    <span className="text-xs text-ink/60">{label}</span>
  </Card>
);

export default function Statistics() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    gameService
      .stats()
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageSkeleton />;
  if (!stats) return null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="mb-8 font-display text-3xl font-bold text-ink">Your statistics</h1>

      <div className="mb-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatBox icon={BarChart3} label="Games Played" value={stats.gamesPlayed} />
        <StatBox icon={Percent} label="Win %" value={`${stats.winPercentage}%`} />
        <StatBox icon={Flame} label="Current Streak" value={stats.currentStreak} />
        <StatBox icon={Zap} label="Best Streak" value={stats.highestStreak} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="mb-4 font-display text-lg font-semibold text-ink">Guess distribution</h2>
          <GuessDistributionChart distribution={stats.guessDistribution} />
        </Card>
        <Card className="p-6">
          <h2 className="mb-4 font-display text-lg font-semibold text-ink">Win / Loss</h2>
          <WinLossDoughnut won={stats.gamesWon} lost={stats.gamesPlayed - stats.gamesWon} />
        </Card>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card className="p-4 text-center">
          <p className="text-xs text-ink/60">Average guesses</p>
          <p className="font-display text-xl font-bold text-ink">{stats.averageGuesses || '-'}</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="text-xs text-ink/60">Fastest win</p>
          <p className="font-display text-xl font-bold text-ink">
            {stats.fastestWinSeconds != null ? `${stats.fastestWinSeconds}s` : '-'}
          </p>
        </Card>
        <Card className="p-4 text-center">
          <p className="text-xs text-ink/60">XP earned</p>
          <p className="font-display text-xl font-bold text-ink">{stats.xp}</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="text-xs text-ink/60">Favorite mode</p>
          <p className="font-display text-xl font-bold capitalize text-ink">{stats.favoriteMode || '-'}</p>
        </Card>
      </div>
    </div>
  );
}
