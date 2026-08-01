import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Mail } from 'lucide-react';
import { authService } from '../services/authService';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [devToken, setDevToken] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await authService.forgotPassword(email);
      setSent(true);
      if (data.devResetToken) setDevToken(data.devResetToken);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md items-center px-4 py-12">
      <Card className="w-full p-8">
        <h1 className="mb-1 font-display text-2xl font-bold text-ink">Reset your password</h1>
        <p className="mb-6 text-sm text-ink/60">We'll send a reset link to your email.</p>

        {sent ? (
          <div className="space-y-4">
            <p className="rounded-xl bg-correct/10 p-4 text-sm text-ink">
              If an account exists for <strong>{email}</strong>, a reset link has been sent.
            </p>
            {devToken && (
              <div className="rounded-xl bg-accent/10 p-4 text-xs text-ink/80">
                <p className="mb-1 font-semibold">Dev mode - no email provider configured:</p>
                <Link to={`/reset-password?token=${devToken}`} className="break-all font-mono text-accent underline">
                  Click here to reset with this token
                </Link>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-ink/70">Email</label>
              <div className="flex items-center gap-2 rounded-xl border border-ink/15 bg-bg px-3 py-2.5">
                <Mail size={16} className="text-ink/40" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-transparent text-sm text-ink outline-none"
                  placeholder="you@example.com"
                />
              </div>
            </div>
            <Button type="submit" className="w-full" loading={loading}>
              Send reset link
            </Button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-ink/60">
          <Link to="/login" className="font-semibold text-accent hover:underline">
            Back to login
          </Link>
        </p>
      </Card>
    </div>
  );
}
