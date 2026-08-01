import { useEffect, useState } from 'react';
import * as Icons from 'lucide-react';
import { Award } from 'lucide-react';
import { achievementService } from '../services/achievementService';
import Card from '../components/ui/Card.jsx';
import Badge from '../components/ui/Badge.jsx';
import PageSkeleton from '../components/ui/PageSkeleton.jsx';

function toPascalCase(kebab) {
  return kebab
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join('');
}

export default function Achievements() {
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    achievementService
      .list()
      .then(setAchievements)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageSkeleton />;

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">Achievements</h1>
          <p className="text-ink/60">{unlockedCount} / {achievements.length} unlocked</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {achievements.map((a) => {
          const IconComp = Icons[toPascalCase(a.icon)] || Award;
          return (
            <Card key={a.key} className={`p-5 ${!a.unlocked ? 'opacity-60 grayscale' : ''}`}>
              <div className="mb-3 flex items-center gap-3">
                <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${a.unlocked ? 'bg-accent/20 text-accent' : 'bg-ink/10 text-ink/40'}`}>
                  <IconComp size={22} />
                </span>
                <div>
                  <h3 className="font-display font-semibold text-ink">{a.title}</h3>
                  <Badge tone={a.unlocked ? 'accent' : 'locked'}>{a.unlocked ? 'Unlocked' : 'Locked'}</Badge>
                </div>
              </div>
              <p className="text-sm text-ink/60">{a.description}</p>
              <p className="mt-2 text-xs font-semibold text-ink/40">
                +{a.xpReward} XP &middot; +{a.coinReward} coins
              </p>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
