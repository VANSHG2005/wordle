import { useEffect, useState } from 'react';
import { Globe, CalendarDays, CalendarRange, Users, Trophy } from 'lucide-react';
import { leaderboardService } from '../services/leaderboardService';
import { useAuth } from '../hooks/useAuth';
import Card from '../components/ui/Card.jsx';
import PageSkeleton from '../components/ui/PageSkeleton.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';

const TABS = [
  { key: 'global', label: 'Global', icon: Globe },
  { key: 'weekly', label: 'Weekly', icon: CalendarDays },
  { key: 'monthly', label: 'Monthly', icon: CalendarRange },
  { key: 'country', label: 'My Country', icon: Trophy },
  { key: 'friends', label: 'Friends', icon: Users },
];

const SORTS = [
  { key: 'xp', label: 'XP' },
  { key: 'wins', label: 'Wins' },
  { key: 'streak', label: 'Streak' },
];

export default function Leaderboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState('global');
  const [sort, setSort] = useState('xp');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    const load = async () => {
      try {
        if (tab === 'global') {
          const data = await leaderboardService.global(sort);
          if (!cancelled) setRows(data.users);
        } else if (tab === 'weekly') {
          const data = await leaderboardService.weekly();
          if (!cancelled) setRows(data);
        } else if (tab === 'monthly') {
          const data = await leaderboardService.monthly();
          if (!cancelled) setRows(data);
        } else if (tab === 'country') {
          const data = await leaderboardService.byCountry(user?.country || 'Unknown', sort);
          if (!cancelled) setRows(data);
        } else if (tab === 'friends') {
          const data = await leaderboardService.friends();
          if (!cancelled) setRows(data);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [tab, sort, user?.country]);

  const showSort = tab === 'global' || tab === 'country';

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="mb-2 font-display text-3xl font-bold text-ink">Leaderboard</h1>
      <p className="mb-6 text-ink/60">See how you stack up against the competition.</p>

      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              tab === t.key ? 'bg-primary text-bg' : 'bg-ink/5 text-ink/70 hover:bg-ink/10'
            }`}
          >
            <t.icon size={14} /> {t.label}
          </button>
        ))}
      </div>

      {showSort && (
        <div className="mb-4 flex gap-2">
          {SORTS.map((s) => (
            <button
              key={s.key}
              onClick={() => setSort(s.key)}
              className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                sort === s.key ? 'bg-accent text-bg' : 'bg-ink/5 text-ink/60'
              }`}
            >
              Sort by {s.label}
            </button>
          ))}
        </div>
      )}

      <Card className="overflow-hidden">
        {loading ? (
          <PageSkeleton />
        ) : rows.length === 0 ? (
          <div className="p-8">
            <EmptyState
              icon={Trophy}
              title="Nothing here yet"
              description={tab === 'friends' ? 'Add some friends to see them here.' : 'Play a few games to appear on this board.'}
            />
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-ink/5 text-xs uppercase text-ink/50">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Player</th>
                <th className="px-4 py-3">Country</th>
                <th className="px-4 py-3 text-right">
                  {tab === 'weekly' || tab === 'monthly' ? 'Wins' : sort === 'wins' ? 'Wins' : sort === 'streak' ? 'Streak' : 'XP'}
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => {
                const isMe = row.username === user?.username || row._id === user?._id;
                return (
                  <tr key={row._id || row.userId || i} className={`border-t border-ink/5 ${isMe ? 'bg-accent/10' : ''}`}>
                    <td className="px-4 py-3 font-mono text-ink/60">{i + 1}</td>
                    <td className="px-4 py-3 font-semibold text-ink">{row.username}{isMe && ' (you)'}</td>
                    <td className="px-4 py-3 text-ink/60">{row.country || '-'}</td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-ink">
                      {tab === 'weekly' || tab === 'monthly'
                        ? row.wins
                        : sort === 'wins'
                        ? row.gamesWon
                        : sort === 'streak'
                        ? row.highestStreak
                        : row.xp}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
