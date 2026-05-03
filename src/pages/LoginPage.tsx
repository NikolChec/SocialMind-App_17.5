import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Sparkles, ShieldCheck } from 'lucide-react';
import { useAuth, type OtpChallenge } from '../lib/auth';
import { LanguageSwitcher } from '../components/LanguageSwitcher';

export function LoginPage() {
  const { t } = useTranslation();
  const { login, verifyOtp } = useAuth();
  const nav = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [challenge, setChallenge] = useState<OtpChallenge | null>(null);
  const [code, setCode] = useState('');

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const ch = await login(username.trim(), password);
      if (ch) {
        setChallenge(ch);
        setBusy(false);
        return;
      }
      nav('/', { replace: true });
    } catch {
      setError(t('auth.invalid'));
    } finally {
      setBusy(false);
    }
  }

  async function onVerify(e: FormEvent) {
    e.preventDefault();
    if (!challenge) return;
    setError(null);
    setBusy(true);
    try {
      await verifyOtp(challenge.otp_token, code, false);
      nav('/', { replace: true });
    } catch (err) {
      const e = err as { body?: { error?: string } };
      const reason = e.body?.error;
      setError(
        reason === 'wrong_code' ? t('auth.otp_wrong')
        : reason === 'expired' ? t('auth.otp_expired')
        : reason === 'too_many_attempts' ? t('auth.otp_locked')
        : t('auth.invalid'),
      );
    } finally {
      setBusy(false);
    }
  }

  if (challenge) {
    return (
      <div className="min-h-full grid place-items-center px-5 py-10 pt-safe">
        <div className="w-full max-w-sm space-y-5">
          <div className="flex justify-start"><LanguageSwitcher /></div>
          <div className="text-center">
            <div className="mx-auto size-16 rounded-3xl bg-gradient-to-br from-violet2 to-sky2 grid place-items-center text-white shadow-pop">
              <ShieldCheck size={28} strokeWidth={2.4} />
            </div>
            <h1 className="font-display text-2xl mt-4 dark:text-slate-100">{t('auth.otp_title')}</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              {t('auth.otp_subtitle', { email: challenge.email_hint })}
            </p>
            {!challenge.delivered && (
              <p className="text-xs text-amber-600 dark:text-amber-400 mt-2">{t('auth.otp_not_delivered')}</p>
            )}
          </div>
          <form onSubmit={onVerify} className="card space-y-3">
            <label className="block">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">{t('auth.otp_code')}</span>
              <input
                autoFocus
                inputMode="numeric"
                pattern="\d{6}"
                maxLength={6}
                autoComplete="one-time-code"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="mt-1 w-full rounded-2xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 px-4 py-3 text-2xl tracking-[0.5em] text-center font-mono focus:outline-none focus:border-violet2"
              />
            </label>
            {error && (
              <div className="text-sm text-rose font-semibold rounded-xl bg-rose/10 px-3 py-2">{error}</div>
            )}
            <button
              type="submit"
              disabled={busy || code.length !== 6}
              className="btn-primary w-full disabled:opacity-50"
            >
              {busy ? t('auth.signing_in') : t('auth.otp_verify')}
            </button>
            <button
              type="button"
              onClick={() => { setChallenge(null); setCode(''); setError(null); }}
              className="w-full text-xs text-slate-500 dark:text-slate-400 hover:text-violet2"
            >
              {t('auth.otp_back')}
            </button>
          </form>
        </div>
      </div>
    );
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

      </div>
    </div>
  );
}
