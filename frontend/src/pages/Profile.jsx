import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Camera, Award, Star, Coins, Gamepad2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services/authService';
import { gameService } from '../services/gameService';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import PageSkeleton from '../components/ui/PageSkeleton.jsx';

const API_ORIGIN = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace('/api', '');

export default function Profile() {
  const { user, updateUserLocally, refreshUser } = useAuth();
  const fileInputRef = useRef(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ username: user?.username || '', country: user?.country || '' });
  const [saving, setSaving] = useState(false);
  const [history, setHistory] = useState(null);
  const [levelProgress, setLevelProgress] = useState(null);

  useEffect(() => {
    gameService.history({ limit: 5 }).then((data) => setHistory(data.games));
    authService.getProfile().then((data) => setLevelProgress(data.levelProgress));
  }, []);

  if (!user) return <PageSkeleton />;

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const updated = await authService.uploadAvatar(file);
      updateUserLocally(updated);
      toast.success('Avatar updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await authService.updateProfile(form);
      updateUserLocally(updated);
      setEditing(false);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const avatarSrc = user.avatar?.startsWith('http') ? user.avatar : `${API_ORIGIN}${user.avatar}`;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <Card className="mb-8 flex flex-col items-center gap-4 p-8 sm:flex-row sm:items-start">
        <div className="relative">
          <img
            src={avatarSrc}
            onError={(e) => { e.currentTarget.src = 'https://api.dicebear.com/7.x/identicon/svg?seed=' + user.username; }}
            alt={user.username}
            className="h-24 w-24 rounded-full border-2 border-ink/10 object-cover"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="absolute -bottom-1 -right-1 rounded-full bg-primary p-1.5 text-bg"
            aria-label="Change avatar"
          >
            <Camera size={14} />
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
        </div>

        <div className="flex-1 text-center sm:text-left">
          {editing ? (
            <form onSubmit={handleSave} className="space-y-2">
              <input
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                className="w-full rounded-lg border border-ink/15 bg-bg px-3 py-1.5 text-sm"
                placeholder="Username"
              />
              <input
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                className="w-full rounded-lg border border-ink/15 bg-bg px-3 py-1.5 text-sm"
                placeholder="Country"
              />
              <div className="flex gap-2">
                <Button size="sm" type="submit" loading={saving}>Save</Button>
                <Button size="sm" variant="ghost" type="button" onClick={() => setEditing(false)}>Cancel</Button>
              </div>
            </form>
          ) : (
            <>
              <h1 className="flex items-center justify-center gap-2 font-display text-2xl font-bold text-ink sm:justify-start">
                {user.username}
              </h1>
              <p className="text-ink/60">{user.country || 'Unknown'} &middot; Level {user.level}</p>
              <Button size="sm" variant="outline" className="mt-3" onClick={() => setEditing(true)}>
                Edit profile
              </Button>
            </>
          )}
        </div>

        <div className="grid grid-cols-3 gap-4 text-center sm:gap-6">
          <div>
            <p className="font-display text-xl font-bold text-ink">{user.xp}</p>
            <p className="text-xs text-ink/50">XP</p>
          </div>
          <div>
            <p className="font-display text-xl font-bold text-ink">{user.coins}</p>
            <p className="text-xs text-ink/50">Coins</p>
          </div>
          <div>
            <p className="font-display text-xl font-bold text-ink">{user.badges?.length || 0}</p>
            <p className="text-xs text-ink/50">Badges</p>
          </div>
        </div>
      </Card>

      {levelProgress && (
        <Card className="mb-8 p-5">
          <div className="mb-2 flex items-center justify-between text-sm font-semibold text-ink">
            <span className="flex items-center gap-1"><Star size={14} className="text-accent" /> Level {levelProgress.level}</span>
            <span className="text-ink/50">{levelProgress.currentLevelXP} / {levelProgress.nextLevelXP} XP</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-ink/10">
            <div className="h-full rounded-full bg-accent" style={{ width: `${levelProgress.percent}%` }} />
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold text-ink">
            <Award size={18} /> Badges
          </h2>
          {user.badges?.length ? (
            <div className="flex flex-wrap gap-2">
              {user.badges.map((b) => (
                <Badge key={b} tone="accent">{b.replace(/_/g, ' ')}</Badge>
              ))}
            </div>
          ) : (
            <p className="text-sm text-ink/50">No badges yet - go win some games!</p>
          )}
        </Card>

        <Card className="p-6">
          <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold text-ink">
            <Gamepad2 size={18} /> Recent games
          </h2>
          {history?.length ? (
            <ul className="space-y-2">
              {history.map((g) => (
                <li key={g._id} className="flex items-center justify-between rounded-lg bg-ink/5 px-3 py-2 text-sm">
                  <span className="capitalize text-ink">{g.mode}</span>
                  <Badge tone={g.status === 'won' ? 'correct' : 'default'}>{g.status}</Badge>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink/50">No games played yet.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
