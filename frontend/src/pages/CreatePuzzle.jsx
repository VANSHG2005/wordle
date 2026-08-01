import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { PenSquare, Copy, Check, Play, Users } from 'lucide-react';
import { customPuzzleService } from '../services/customPuzzleService';
import { useGame } from '../hooks/useGame';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';

function shareUrlFor(code) {
  return `${window.location.origin}/puzzle/${code}`;
}

export default function CreatePuzzle() {
  const game = useGame();
  const navigate = useNavigate();

  const [playCode, setPlayCode] = useState('');
  const [joining, setJoining] = useState(false);

  const [word, setWord] = useState('');
  const [clue, setClue] = useState('');
  const [creating, setCreating] = useState(false);
  const [created, setCreated] = useState(null);
  const [copiedCode, setCopiedCode] = useState(null);

  const [myPuzzles, setMyPuzzles] = useState([]);

  useEffect(() => {
    customPuzzleService.mine().then(setMyPuzzles).catch(() => {});
  }, []);

  const handleJoin = async (e) => {
    e.preventDefault();
    if (!playCode.trim()) return;
    setJoining(true);
    try {
      await game.startCustomGame(playCode.trim().toUpperCase());
      navigate('/play');
    } catch {
      // toast already shown by GameContext
    } finally {
      setJoining(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const puzzle = await customPuzzleService.create(word, clue);
      setCreated(puzzle);
      setMyPuzzles((prev) => [puzzle, ...prev]);
      setWord('');
      setClue('');
      toast.success('Puzzle created!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create puzzle');
    } finally {
      setCreating(false);
    }
  };

  const copyLink = async (code) => {
    try {
      await navigator.clipboard.writeText(shareUrlFor(code));
      setCopiedCode(code);
      toast.success('Link copied!');
      setTimeout(() => setCopiedCode(null), 2000);
    } catch {
      toast.error('Could not copy link');
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="mb-2 font-display text-3xl font-bold text-ink">Custom puzzles</h1>
      <p className="mb-8 text-ink/60">Create a word for friends to guess, or play one they've sent you.</p>

      <Card className="mb-8 p-6">
        <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-semibold text-ink">
          <Users size={18} /> Play a shared puzzle
        </h2>
        <form onSubmit={handleJoin} className="flex gap-2">
          <input
            value={playCode}
            onChange={(e) => setPlayCode(e.target.value)}
            placeholder="Enter a 6-character code"
            maxLength={6}
            className="flex-1 rounded-lg border border-ink/15 bg-bg px-3 py-2 font-mono text-sm uppercase tracking-widest"
          />
          <Button type="submit" loading={joining}>
            <Play size={16} /> Play
          </Button>
        </form>
      </Card>

      <Card className="mb-8 p-6">
        <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-semibold text-ink">
          <PenSquare size={18} /> Create a puzzle
        </h2>
        <form onSubmit={handleCreate} className="space-y-3">
          <input
            value={word}
            onChange={(e) => setWord(e.target.value.replace(/[^a-zA-Z]/g, ''))}
            placeholder="Your word (4-7 letters)"
            minLength={4}
            maxLength={7}
            required
            className="w-full rounded-lg border border-ink/15 bg-bg px-3 py-2 font-mono text-sm uppercase tracking-widest"
          />
          <input
            value={clue}
            onChange={(e) => setClue(e.target.value)}
            placeholder="Optional clue (shown before they play)"
            maxLength={140}
            className="w-full rounded-lg border border-ink/15 bg-bg px-3 py-2 text-sm"
          />
          <Button type="submit" loading={creating}>Create puzzle</Button>
        </form>

        {created && (
          <div className="mt-4 rounded-xl bg-accent/10 p-4">
            <p className="mb-1 text-sm font-semibold text-ink">Share this with friends:</p>
            <div className="flex items-center gap-2">
              <code className="flex-1 truncate rounded-lg bg-bg px-3 py-2 text-sm">{shareUrlFor(created.code)}</code>
              <Button size="sm" variant="outline" onClick={() => copyLink(created.code)}>
                {copiedCode === created.code ? <Check size={14} /> : <Copy size={14} />}
              </Button>
            </div>
          </div>
        )}
      </Card>

      <Card className="p-6">
        <h2 className="mb-4 font-display text-lg font-semibold text-ink">Your puzzles</h2>
        {myPuzzles.length === 0 ? (
          <p className="text-sm text-ink/50">You haven't created any puzzles yet.</p>
        ) : (
          <ul className="space-y-2">
            {myPuzzles.map((p) => (
              <li key={p.code} className="flex items-center justify-between rounded-lg bg-ink/5 px-3 py-2 text-sm">
                <div>
                  <span className="font-mono font-bold">{p.code}</span>
                  {p.clue && <span className="ml-2 text-ink/50">&ldquo;{p.clue}&rdquo;</span>}
                </div>
                <div className="flex items-center gap-2">
                  <Badge>{p.playCount ?? 0} plays</Badge>
                  <button onClick={() => copyLink(p.code)} className="rounded p-1 hover:bg-ink/10">
                    {copiedCode === p.code ? <Check size={14} /> : <Copy size={14} />}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
