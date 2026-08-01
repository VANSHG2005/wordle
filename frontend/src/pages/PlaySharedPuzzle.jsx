import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Puzzle, Play } from 'lucide-react';
import { customPuzzleService } from '../services/customPuzzleService';
import { useAuth } from '../hooks/useAuth';
import { useGame } from '../hooks/useGame';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import PageSkeleton from '../components/ui/PageSkeleton.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';

export default function PlaySharedPuzzle() {
  const { code } = useParams();
  const { user, loading: authLoading } = useAuth();
  const game = useGame();
  const navigate = useNavigate();

  const [puzzle, setPuzzle] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    if (!user) return;
    customPuzzleService
      .lookup(code)
      .then(setPuzzle)
      .catch(() => setNotFound(true));
  }, [code, user]);

  const handlePlay = async () => {
    setStarting(true);
    try {
      await game.startCustomGame(code);
      navigate('/play');
    } catch {
      // toast already shown
    } finally {
      setStarting(false);
    }
  };

  if (authLoading) return <PageSkeleton />;

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <Card className="p-8">
          <EmptyState
            icon={Puzzle}
            title="Log in to play this puzzle"
            description="Someone shared a custom Wordly puzzle with you - sign in or create a free account to play it."
            action={
              <div className="mt-2 flex gap-3">
                <Button as={Link} to="/login" state={{ from: { pathname: `/puzzle/${code}` } }}>Log in</Button>
                <Button as={Link} to="/register" variant="outline">Sign up</Button>
              </div>
            }
          />
        </Card>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <Card className="p-8">
          <EmptyState icon={Puzzle} title="Puzzle not found" description="This link may be invalid or the puzzle was removed." />
        </Card>
      </div>
    );
  }

  if (!puzzle) return <PageSkeleton />;

  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <Card className="p-8">
        <Puzzle size={36} className="mx-auto mb-4 text-accent" />
        <h1 className="font-display text-2xl font-bold text-ink">
          {puzzle.creator ? `${puzzle.creator.username}'s puzzle` : 'A custom puzzle'}
        </h1>
        <p className="mt-2 text-ink/60">{puzzle.wordLength}-letter word &middot; {puzzle.playCount} play{puzzle.playCount === 1 ? '' : 's'} so far</p>
        {puzzle.clue && (
          <p className="mt-4 rounded-xl bg-accent/10 p-3 text-sm italic text-ink">&ldquo;{puzzle.clue}&rdquo;</p>
        )}
        <Button className="mt-6 w-full" size="lg" loading={starting} onClick={handlePlay}>
          <Play size={18} /> Play this puzzle
        </Button>
      </Card>
    </div>
  );
}
