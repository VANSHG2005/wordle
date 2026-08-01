import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Lock } from 'lucide-react';
import { authService } from '../services/authService';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authService.resetPassword(token, password);
      toast.success('Password reset. You can now log in.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed - the link may have expired');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md items-center px-4 py-12">
      <Card className="w-full p-8">
        <h1 className="mb-1 font-display text-2xl font-bold text-ink">Set a new password</h1>
        <p className="mb-6 text-sm text-ink/60">Choose a strong password you haven't used before.</p>

        {!token && (
          <p className="mb-4 rounded-xl bg-red-500/10 p-3 text-sm text-red-600">
            Missing reset token. Please use the link from your email.
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-ink/70">New password</label>
            <div className="flex items-center gap-2 rounded-xl border border-ink/15 bg-bg px-3 py-2.5">
              <Lock size={16} className="text-ink/40" />
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent text-sm text-ink outline-none"
                placeholder="At least 8 characters"
              />
            </div>
          </div>
          <Button type="submit" className="w-full" loading={loading} disabled={!token}>
            Reset password
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-ink/60">
          <Link to="/login" className="font-semibold text-accent hover:underline">
            Back to login
          </Link>
        </p>
      </Card>
    </div>
  );
}
