import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { LayoutDashboard, Users, BookText, Trash2, Ban, ShieldCheck, Plus } from 'lucide-react';
import { adminService } from '../services/adminService';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import PageSkeleton from '../components/ui/PageSkeleton.jsx';

const TABS = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'users', label: 'Users', icon: Users },
  { key: 'words', label: 'Words', icon: BookText },
];

function DashboardTab() {
  const [data, setData] = useState(null);
  useEffect(() => { adminService.dashboard().then(setData); }, []);
  if (!data) return <PageSkeleton />;

  const boxes = [
    { label: 'Total Users', value: data.stats.userCount },
    { label: 'Total Games', value: data.stats.gameCount },
    { label: 'Words in Bank', value: data.stats.wordCount },
    { label: 'Games Today', value: data.stats.gamesToday },
    { label: 'Active (24h)', value: data.stats.activeToday },
    { label: 'Win / Loss', value: `${data.winLoss.won || 0} / ${data.winLoss.lost || 0}` },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      {boxes.map((b) => (
        <Card key={b.label} className="p-5 text-center">
          <p className="font-display text-2xl font-bold text-ink">{b.value}</p>
          <p className="text-xs text-ink/60">{b.label}</p>
        </Card>
      ))}
    </div>
  );
}

function UsersTab() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => adminService.users({ search }).then((d) => setUsers(d.users)).finally(() => setLoading(false));

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleBan = async (u) => {
    try {
      await adminService.updateUser(u._id, { isBanned: !u.isBanned });
      toast.success(u.isBanned ? 'User unbanned' : 'User banned');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const handleRoleToggle = async (u) => {
    try {
      await adminService.updateUser(u._id, { role: u.role === 'admin' ? 'user' : 'admin' });
      toast.success('Role updated');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const handleDelete = async (u) => {
    if (!confirm(`Delete ${u.username}? This cannot be undone.`)) return;
    try {
      await adminService.deleteUser(u._id);
      toast.success('User deleted');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div>
      <div className="mb-4 flex gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && load()}
          placeholder="Search by username or email"
          className="flex-1 rounded-lg border border-ink/15 bg-bg px-3 py-2 text-sm"
        />
        <Button onClick={load}>Search</Button>
      </div>

      <Card className="overflow-x-auto">
        {loading ? (
          <PageSkeleton />
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-ink/5 text-xs uppercase text-ink/50">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">XP</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className="border-t border-ink/5">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-ink">{u.username}</p>
                    <p className="text-xs text-ink/50">{u.email}</p>
                  </td>
                  <td className="px-4 py-3"><Badge tone={u.role === 'admin' ? 'accent' : 'default'}>{u.role}</Badge></td>
                  <td className="px-4 py-3 font-mono">{u.xp}</td>
                  <td className="px-4 py-3">
                    <Badge tone={u.isBanned ? 'default' : 'correct'}>{u.isBanned ? 'Banned' : 'Active'}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button title="Toggle admin" onClick={() => handleRoleToggle(u)} className="rounded p-1.5 hover:bg-ink/10">
                        <ShieldCheck size={16} />
                      </button>
                      <button title="Ban / unban" onClick={() => handleBan(u)} className="rounded p-1.5 hover:bg-ink/10">
                        <Ban size={16} />
                      </button>
                      <button title="Delete" onClick={() => handleDelete(u)} className="rounded p-1.5 text-red-500 hover:bg-red-500/10">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}

function WordsTab() {
  const [words, setWords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [form, setForm] = useState({ word: '', difficulty: 'normal', category: 'general', language: 'en' });
  const [bulkText, setBulkText] = useState('');

  const load = () => adminService.words(filter ? { difficulty: filter } : {}).then((d) => setWords(d.words)).finally(() => setLoading(false));

  useEffect(() => { load(); }, [filter]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await adminService.createWord(form);
      toast.success('Word added');
      setForm({ ...form, word: '' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add word');
    }
  };

  const handleBulk = async () => {
    const lines = bulkText.split('\n').map((l) => l.trim()).filter(Boolean);
    const words = lines.map((line) => {
      const [word, difficulty = 'normal', category = 'general', language = 'en'] = line.split(',').map((s) => s.trim());
      return { word, difficulty, category, language };
    });
    if (!words.length) return toast.error('Nothing to upload');
    try {
      const res = await adminService.bulkWords(words);
      toast.success(`${res.insertedCount} words uploaded`);
      setBulkText('');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Bulk upload failed');
    }
  };

  const handleDelete = async (id) => {
    try {
      await adminService.deleteWord(id);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div className="space-y-6">
      <Card className="p-5">
        <h3 className="mb-3 font-display font-semibold text-ink">Add a word</h3>
        <form onSubmit={handleAdd} className="flex flex-wrap gap-2">
          <input
            required
            value={form.word}
            onChange={(e) => setForm({ ...form, word: e.target.value })}
            placeholder="word"
            className="flex-1 rounded-lg border border-ink/15 bg-bg px-3 py-2 text-sm"
          />
          <select
            value={form.difficulty}
            onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
            className="rounded-lg border border-ink/15 bg-bg px-3 py-2 text-sm"
          >
            <option value="easy">Easy (4)</option>
            <option value="normal">Normal (5)</option>
            <option value="hard">Hard (6)</option>
            <option value="expert">Expert (7)</option>
          </select>
          <input
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            placeholder="category"
            className="w-32 rounded-lg border border-ink/15 bg-bg px-3 py-2 text-sm"
          />
          <Button type="submit"><Plus size={14} /> Add</Button>
        </form>
      </Card>

      <Card className="p-5">
        <h3 className="mb-2 font-display font-semibold text-ink">Bulk upload</h3>
        <p className="mb-2 text-xs text-ink/50">One word per line: word,difficulty,category,language</p>
        <textarea
          value={bulkText}
          onChange={(e) => setBulkText(e.target.value)}
          rows={4}
          placeholder={'crane,normal,general,en\nplanet,hard,science,en'}
          className="w-full rounded-lg border border-ink/15 bg-bg px-3 py-2 font-mono text-xs"
        />
        <Button className="mt-2" onClick={handleBulk}>Upload</Button>
      </Card>

      <div className="flex gap-2">
        {['', 'easy', 'normal', 'hard', 'expert'].map((d) => (
          <button
            key={d || 'all'}
            onClick={() => setFilter(d)}
            className={`rounded-full px-3 py-1 text-xs font-semibold ${filter === d ? 'bg-primary text-bg' : 'bg-ink/5 text-ink/60'}`}
          >
            {d || 'All'}
          </button>
        ))}
      </div>

      <Card className="max-h-96 overflow-y-auto">
        {loading ? (
          <PageSkeleton />
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 bg-surface text-xs uppercase text-ink/50">
              <tr>
                <th className="px-4 py-2">Word</th>
                <th className="px-4 py-2">Difficulty</th>
                <th className="px-4 py-2">Category</th>
                <th className="px-4 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {words.map((w) => (
                <tr key={w._id} className="border-t border-ink/5">
                  <td className="px-4 py-2 font-mono uppercase">{w.word}</td>
                  <td className="px-4 py-2 capitalize">{w.difficulty}</td>
                  <td className="px-4 py-2">{w.category}</td>
                  <td className="px-4 py-2 text-right">
                    <button onClick={() => handleDelete(w._id)} className="rounded p-1 text-red-500 hover:bg-red-500/10">
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}

export default function Admin() {
  const [tab, setTab] = useState('dashboard');

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="mb-8 font-display text-3xl font-bold text-ink">Admin panel</h1>

      <div className="mb-6 flex gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold ${
              tab === t.key ? 'bg-primary text-bg' : 'bg-ink/5 text-ink/70 hover:bg-ink/10'
            }`}
          >
            <t.icon size={14} /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'dashboard' && <DashboardTab />}
      {tab === 'users' && <UsersTab />}
      {tab === 'words' && <WordsTab />}
    </div>
  );
}
