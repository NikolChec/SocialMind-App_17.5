import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Sparkles } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { LanguageSwitcher } from '../components/LanguageSwitcher';

export function LoginPage() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const nav = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await login(username.trim(), password);
      nav('/', { replace: true });
    } catch {
      setError(t('auth.invalid'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-full grid place-items-center px-5 py-10 pt-safe">
      <div className="w-full max-w-sm space-y-5">
        <div className="flex justify-start"><LanguageSwitcher /></div>

        <div className="text-center">
          <div className="mx-auto size-16 rounded-3xl bg-gradient-to-br from-violet2 to-sky2 grid place-items-center text-white shadow-pop">
            <Sparkles size={28} strokeWidth={2.4} />
          </div>
          <h1 className="font-display text-2xl mt-4 dark:text-slate-100">{t('auth.title')}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t('auth.subtitle')}</p>
        </div>

        <form onSubmit={onSubmit} className="card space-y-3">
          <label className="block">
            <span className="text-xs font-bold text-slate-600 dark:text-slate-300">{t('auth.username')}</span>
            <input
              autoFocus
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 px-4 py-3 text-sm focus:outline-none focus:border-violet2"
            />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-slate-600 dark:text-slate-300">{t('auth.password')}</span>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 px-4 py-3 text-sm focus:outline-none focus:border-violet2"
            />
          </label>
          {error && (
            <div className="text-sm text-rose font-semibold rounded-xl bg-rose/10 px-3 py-2">
              {error}
            </div>
          )}
          <button
            type="submit"
            disabled={busy || !username || !password}
            className="btn-primary w-full disabled:opacity-50"
          >
            {busy ? t('auth.signing_in') : t('auth.signin')}
          </button>
        </form>

        <div className="text-center text-xs text-slate-400 dark:text-slate-500">
          demo: <span className="font-mono">dana</span> / <span className="font-mono">child123</span>
        </div>
      </div>
    </div>
  );
}
