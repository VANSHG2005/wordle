import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, Target, Flame, Trophy, Palette, Users, Clock } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Tile from '../components/game/Tile.jsx';

const PREVIEW_ROW_1 = [
  { letter: 'c', status: 'absent' },
  { letter: 'r', status: 'present' },
  { letter: 'a', status: 'absent' },
  { letter: 'n', status: 'correct' },
  { letter: 'e', status: 'correct' },
];
const PREVIEW_ROW_2 = [
  { letter: 'g', status: 'absent' },
  { letter: 'r', status: 'correct' },
  { letter: 'a', status: 'correct' },
  { letter: 'p', status: 'correct' },
  { letter: 'e', status: 'correct' },
];

const FEATURES = [
  { icon: Target, title: 'Five game modes', desc: 'Daily, Unlimited, Practice, Timed, and Survival - pick your challenge.' },
  { icon: Flame, title: 'Streaks & XP', desc: 'Build streaks, earn XP, and level up every time you play.' },
  { icon: Trophy, title: 'Leaderboards', desc: 'Compete globally, weekly, monthly, by country, or against friends.' },
  { icon: Palette, title: '8 themes', desc: 'From clean Light mode to full Cyberpunk neon - unlock them all.' },
  { icon: Users, title: 'Achievements', desc: 'Unlock badges for speed runs, no-hint wins, and long streaks.' },
  { icon: Clock, title: 'Timed & Survival', desc: 'Race the clock or see how many words you can solve in a row.' },
];

const TESTIMONIALS = [
  { name: 'Priya S.', quote: 'The streak tracking is what keeps me coming back every morning.' },
  { name: 'Daniel K.', quote: 'Survival mode is dangerously addictive. Lost track of time.' },
  { name: 'Amara O.', quote: 'Love that I can practice at 7 letters when the daily feels too easy.' },
];

const HOW_TO_PLAY = [
  'Guess the hidden word within the attempt limit for your mode.',
  'Green means the letter is correct and in the right spot.',
  'Yellow means the letter is in the word, but the wrong spot.',
  'Gray means the letter isn\u2019t in the word at all.',
];

export default function Landing() {
  const { user } = useAuth();

  return (
    <div>
      {/* Hero */}
      <section className="mx-auto flex max-w-6xl flex-col-reverse items-center gap-10 px-4 py-16 md:flex-row md:py-24">
        <div className="flex-1 text-center md:text-left">
          <span className="mb-4 inline-flex items-center gap-1 rounded-full bg-accent/15 px-3 py-1 text-sm font-semibold text-accent">
            <Sparkles size={14} /> New: Survival mode
          </span>
          <h1 className="font-display text-4xl font-bold leading-tight text-ink sm:text-5xl">
            Guess the word.
            <br /> Build the streak.
          </h1>
          <p className="mx-auto mt-4 max-w-md text-lg text-ink/70 md:mx-0">
            Wordly is a modern word-guessing game with daily challenges, XP, leaderboards, and a shop full of
            themes to unlock.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row md:justify-start">
            <Button as={Link} to={user ? '/play' : '/register'} size="lg">
              {user ? 'Play now' : 'Get started free'}
            </Button>
            <Button as={Link} to={user ? '/leaderboard' : '/login'} variant="outline" size="lg">
              {user ? 'View leaderboard' : 'Log in'}
            </Button>
          </div>
        </div>

        <Card className="flex-1 p-8">
          <div className="flex flex-col items-center gap-2">
            <div className="flex gap-1.5">
              {PREVIEW_ROW_1.map((t, i) => <Tile key={i} letter={t.letter} status={t.status} />)}
            </div>
            <div className="flex gap-1.5">
              {PREVIEW_ROW_2.map((t, i) => <Tile key={i} letter={t.letter} status={t.status} />)}
            </div>
          </div>
        </Card>
      </section>

      {/* How to play */}
      <section className="border-y border-ink/10 bg-surface/50 py-16">
        <div className="mx-auto max-w-4xl px-4">
          <h2 className="mb-8 text-center font-display text-3xl font-bold text-ink">How to play</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {HOW_TO_PLAY.map((step, i) => (
              <div key={i} className="flex items-start gap-3 rounded-xl bg-surface p-4">
                <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-primary font-mono text-sm font-bold text-bg">
                  {i + 1}
                </span>
                <p className="text-sm text-ink/70">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Daily challenge teaser */}
      <section className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h2 className="font-display text-3xl font-bold text-ink">One word. Every day.</h2>
        <p className="mx-auto mt-3 max-w-xl text-ink/70">
          Everyone gets the same 5-letter word each day. Solve it, protect your streak, and compare your result
          with players around the world.
        </p>
        <Button as={Link} to={user ? '/play' : '/register'} className="mt-6" size="lg">
          Play today's word
        </Button>
      </section>

      {/* Features */}
      <section className="border-y border-ink/10 bg-surface/50 py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="mb-10 text-center font-display text-3xl font-bold text-ink">Everything you need to compete</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => (
              <motion.div key={i} whileHover={{ y: -4 }}>
                <Card className="h-full p-6">
                  <f.icon className="mb-3 text-accent" size={28} />
                  <h3 className="mb-1 font-display text-lg font-semibold text-ink">{f.title}</h3>
                  <p className="text-sm text-ink/60">{f.desc}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="mb-10 text-center font-display text-3xl font-bold text-ink">Players love it</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <Card key={i} className="p-6">
              <p className="mb-4 text-ink/80">&ldquo;{t.quote}&rdquo;</p>
              <p className="text-sm font-semibold text-ink/60">{t.name}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-4xl px-4 pb-24 text-center">
        <Card className="p-10">
          <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">Ready to start your streak?</h2>
          <p className="mx-auto mt-2 max-w-md text-ink/70">
            Create a free account and jump straight into today's puzzle.
          </p>
          <Button as={Link} to={user ? '/play' : '/register'} size="lg" className="mt-6">
            {user ? 'Play now' : 'Create free account'}
          </Button>
        </Card>
      </section>
    </div>
  );
}
