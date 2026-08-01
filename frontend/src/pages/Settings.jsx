import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Lock, Palette, Globe, Trash2, Check } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import { authService } from '../services/authService';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Modal from '../components/ui/Modal.jsx';

const THEMES = [
  { key: 'light', label: 'Light' },
  { key: 'dark', label: 'Dark' },
  { key: 'blue', label: 'Blue' },
  { key: 'cyberpunk', label: 'Cyberpunk' },
  { key: 'neon', label: 'Neon' },
  { key: 'forest', label: 'Forest' },
  { key: 'ocean', label: 'Ocean' },
  { key: 'sunset', label: 'Sunset' },
];

const LANGUAGES = [
  { key: 'en', label: 'English' },
  { key: 'hi', label: 'Hindi' },
  { key: 'es', label: 'Spanish' },
  { key: 'fr', label: 'French' },
  { key: 'de', label: 'German' },
];

export default function Settings() {
  const { user, logout, updateUserLocally } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '' });
  const [changingPassword, setChangingPassword] = useState(false);
  const [language, setLanguage] = useState(user?.language || 'en');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setChangingPassword(true);
    try {
      await authService.changePassword(passwordForm.currentPassword, passwordForm.newPassword);
      toast.success('Password changed');
      setPasswordForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not change password');
    } finally {
      setChangingPassword(false);
    }
  };

  const handleLanguageChange = async (lang) => {
    setLanguage(lang);
    try {
      const updated = await authService.updateProfile({ language: lang });
      updateUserLocally(updated);
    } catch {
      toast.error('Could not update language');
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      await authService.deleteAccount();
      toast.success('Account deleted');
      await logout();
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete account');
    } finally {
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="mb-8 font-display text-3xl font-bold text-ink">Settings</h1>

      <div className="space-y-8">
        <Card className="p-6">
          <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold text-ink">
            <Palette size={18} /> Theme
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {THEMES.map((t) => (
              <button
                key={t.key}
                onClick={() => setTheme(t.key)}
                className={`flex items-center justify-between rounded-xl border-2 px-3 py-2 text-sm font-semibold transition-colors ${
                  theme === t.key ? 'border-accent text-ink' : 'border-ink/10 text-ink/60 hover:border-ink/30'
                }`}
              >
                {t.label}
                {theme === t.key && <Check size={14} className="text-accent" />}
              </button>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold text-ink">
            <Globe size={18} /> Language
          </h2>
          <select
            value={language}
            onChange={(e) => handleLanguageChange(e.target.value)}
            className="w-full rounded-lg border border-ink/15 bg-bg px-3 py-2 text-sm text-ink sm:w-64"
          >
            {LANGUAGES.map((l) => (
              <option key={l.key} value={l.key}>{l.label}</option>
            ))}
          </select>
          <p className="mt-2 text-xs text-ink/50">Word lists for non-English languages are curated by admins and may be limited.</p>
        </Card>

        <Card className="p-6">
          <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold text-ink">
            <Lock size={18} /> Change password
          </h2>
          <form onSubmit={handleChangePassword} className="space-y-3 sm:max-w-sm">
            <input
              type="password"
              required
              placeholder="Current password"
              value={passwordForm.currentPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
              className="w-full rounded-lg border border-ink/15 bg-bg px-3 py-2 text-sm"
            />
            <input
              type="password"
              required
              minLength={8}
              placeholder="New password (min 8 characters)"
              value={passwordForm.newPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
              className="w-full rounded-lg border border-ink/15 bg-bg px-3 py-2 text-sm"
            />
            <Button type="submit" loading={changingPassword}>Update password</Button>
          </form>
        </Card>

        <Card className="border-red-500/30 p-6">
          <h2 className="mb-2 flex items-center gap-2 font-display text-lg font-semibold text-red-500">
            <Trash2 size={18} /> Delete account
          </h2>
          <p className="mb-4 text-sm text-ink/60">This permanently deletes your account, stats, and progress. This cannot be undone.</p>
          <Button variant="danger" onClick={() => setConfirmDelete(true)}>Delete my account</Button>
        </Card>
      </div>

      <Modal open={confirmDelete} onClose={() => setConfirmDelete(false)} title="Delete account?">
        <p className="mb-6 text-sm text-ink/70">
          Are you absolutely sure? All of your stats, coins, and achievements will be lost permanently.
        </p>
        <div className="flex gap-3">
          <Button variant="ghost" className="flex-1" onClick={() => setConfirmDelete(false)}>Cancel</Button>
          <Button variant="danger" className="flex-1" loading={deleting} onClick={handleDeleteAccount}>
            Yes, delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}
