import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Mail, Lock, User } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form);
      toast.success('Account created! Welcome to Wordly.');
      navigate('/play');
    } catch (err) {
      const msg = err.response?.data?.errors?.[0]?.message || err.response?.data?.message || 'Registration failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md items-center px-4 py-12">
      <Card className="w-full p-8">
        <h1 className="mb-1 font-display text-2xl font-bold text-ink">Create your account</h1>
        <p className="mb-6 text-sm text-ink/60">Start your first streak today.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-ink/70">Username</label>
            <div className="flex items-center gap-2 rounded-xl border border-ink/15 bg-bg px-3 py-2.5">
              <User size={16} className="text-ink/40" />
              <input
                required
                minLength={3}
                maxLength={20}
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                className="w-full bg-transparent text-sm text-ink outline-none"
                placeholder="word_wizard"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink/70">Email</label>
            <div className="flex items-center gap-2 rounded-xl border border-ink/15 bg-bg px-3 py-2.5">
              <Mail size={16} className="text-ink/40" />
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full bg-transparent text-sm text-ink outline-none"
                placeholder="you@example.com"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink/70">Password</label>
            <div className="flex items-center gap-2 rounded-xl border border-ink/15 bg-bg px-3 py-2.5">
              <Lock size={16} className="text-ink/40" />
              <input
                type="password"
                required
                minLength={8}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full bg-transparent text-sm text-ink outline-none"
                placeholder="At least 8 characters"
              />
            </div>
          </div>
          <Button type="submit" className="w-full" loading={loading}>
            Create account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-ink/60">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-accent hover:underline">
            Log in
          </Link>
        </p>
      </Card>
    </div>
  );
}
