import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, Sun, Moon, LogOut, ShieldCheck, Coins, Puzzle } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';

const links = [
  { to: '/play', label: 'Play' },
  { to: '/statistics', label: 'Statistics' },
  { to: '/leaderboard', label: 'Leaderboard' },
  { to: '/achievements', label: 'Achievements' },
  { to: '/store', label: 'Store' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleDarkMode } = useTheme();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-bg/90 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold text-ink">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-correct font-mono text-white">W</span>
          Wordly
        </Link>

        {user && (
          <div className="hidden items-center gap-6 md:flex">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors ${isActive ? 'text-accent' : 'text-ink/70 hover:text-ink'}`
                }
              >
                {l.label}
              </NavLink>
            ))}
            <NavLink
              to="/create-puzzle"
              className={({ isActive }) => `flex items-center gap-1 text-sm font-medium ${isActive ? 'text-accent' : 'text-ink/70 hover:text-ink'}`}
            >
              <Puzzle size={15} /> Puzzles
            </NavLink>
            {user.role === 'admin' && (
              <NavLink
                to="/admin"
                className={({ isActive }) => `flex items-center gap-1 text-sm font-medium ${isActive ? 'text-accent' : 'text-ink/70 hover:text-ink'}`}
              >
                <ShieldCheck size={16} /> Admin
              </NavLink>
            )}
          </div>
        )}

        <div className="flex items-center gap-3">
          <button
            onClick={toggleDarkMode}
            aria-label="Toggle dark mode"
            className="rounded-full p-2 text-ink/70 hover:bg-ink/10"
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>

          {user ? (
            <>
              <div className="hidden items-center gap-1 rounded-full bg-ink/5 px-3 py-1.5 text-sm font-semibold text-ink sm:flex">
                <Coins size={14} className="text-accent" /> {user.coins}
              </div>
              <Link to="/profile" className="flex items-center gap-2">
                <img
                  src={user.avatar?.startsWith('http') ? user.avatar : `${import.meta.env.VITE_API_URL?.replace('/api', '') || ''}${user.avatar}`}
                  onError={(e) => { e.currentTarget.style.display = 'none'; }}
                  alt={user.username}
                  className="h-8 w-8 rounded-full border border-ink/10 object-cover"
                />
              </Link>
              <button
                onClick={handleLogout}
                aria-label="Log out"
                className="hidden rounded-full p-2 text-ink/70 hover:bg-ink/10 sm:block"
              >
                <LogOut size={18} />
              </button>
              <button className="md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">
                {open ? <X size={22} /> : <Menu size={22} />}
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="text-sm font-semibold text-ink/80 hover:text-ink">
                Log in
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-bg hover:opacity-90"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      </nav>

      {open && user && (
        <div className="border-t border-ink/10 bg-bg px-4 py-3 md:hidden">
          <div className="flex flex-col gap-3">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} onClick={() => setOpen(false)} className="text-sm font-medium text-ink/80">
                {l.label}
              </NavLink>
            ))}
            <NavLink to="/create-puzzle" onClick={() => setOpen(false)} className="text-sm font-medium text-ink/80">
              Puzzles
            </NavLink>
            {user.role === 'admin' && (
              <NavLink to="/admin" onClick={() => setOpen(false)} className="text-sm font-medium text-ink/80">
                Admin
              </NavLink>
            )}
            <NavLink to="/settings" onClick={() => setOpen(false)} className="text-sm font-medium text-ink/80">
              Settings
            </NavLink>
            <button onClick={handleLogout} className="text-left text-sm font-medium text-red-500">
              Log out
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
