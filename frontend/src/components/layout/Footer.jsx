import { Link } from 'react-router-dom';
import { Github, Twitter } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-ink/10 bg-bg">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          <div className="col-span-2 sm:col-span-1">
            <div className="mb-2 flex items-center gap-2 font-display text-lg font-bold text-ink">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-correct font-mono text-sm text-white">W</span>
              Wordly
            </div>
            <p className="text-sm text-ink/60">A modern daily word game with stats, streaks, and friendly competition.</p>
          </div>
          <div>
            <h4 className="mb-2 text-sm font-semibold text-ink">Game</h4>
            <ul className="space-y-1 text-sm text-ink/60">
              <li><Link to="/play" className="hover:text-ink">Play</Link></li>
              <li><Link to="/leaderboard" className="hover:text-ink">Leaderboard</Link></li>
              <li><Link to="/achievements" className="hover:text-ink">Achievements</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-2 text-sm font-semibold text-ink">Account</h4>
            <ul className="space-y-1 text-sm text-ink/60">
              <li><Link to="/profile" className="hover:text-ink">Profile</Link></li>
              <li><Link to="/settings" className="hover:text-ink">Settings</Link></li>
              <li><Link to="/store" className="hover:text-ink">Store</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-2 text-sm font-semibold text-ink">Connect</h4>
            <div className="flex gap-3 text-ink/60">
              <a href="#" aria-label="GitHub" className="hover:text-ink"><Github size={18} /></a>
              <a href="#" aria-label="Twitter" className="hover:text-ink"><Twitter size={18} /></a>
            </div>
          </div>
        </div>
        <div className="mt-8 border-t border-ink/10 pt-6 text-center text-xs text-ink/50">
          &copy; {new Date().getFullYear()} Wordly. Not affiliated with the original Wordle or The New York Times.
        </div>
      </div>
    </footer>
  );
}
