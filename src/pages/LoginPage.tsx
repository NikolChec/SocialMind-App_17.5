import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { useAuth, StudentStoreError } from '../lib/auth';

type Mode = 'login' | 'signup';

export function LoginPage() {
  const { login, signUp } = useAuth();
  const nav = useNavigate();
  const [mode, setMode] = useState<Mode>('login');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Login fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Sign-up fields
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [grade, setGrade] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [classCode, setClassCode] = useState('');

  async function onLogin(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const profile = await login(email.trim(), password);
      const next = profile.questionnaireCompleted
        ? (profile.guideSeen ? '/' : '/guide')
        : '/onboarding';
      nav(next, { replace: true });
    } catch (err) {
      if (err instanceof StudentStoreError) {
        setError(err.code === 'not_found' ? 'No account found for that email.' : 'Wrong password. Try again.');
      } else {
        setError('Something went wrong. Try again.');
      }
    } finally {
      setBusy(false);
    }
  }

  async function onSignUp(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await signUp({
        name: name.trim(),
        age: Number(age),
        grade: Number(grade),
        email: signupEmail.trim(),
        password: signupPassword,
        classCode: classCode.trim() || undefined,
      });
      nav('/onboarding', { replace: true });
    } catch (err) {
      if (err instanceof StudentStoreError && err.code === 'email_taken') {
        setError('An account with that email already exists. Try logging in.');
      } else {
        setError('Could not create the account. Check your inputs.');
      }
    } finally {
      setBusy(false);
    }
  }

  const loginValid = email.trim().length > 0 && password.length > 0;
  const signupValid =
    name.trim().length > 0 &&
    Number(age) > 0 &&
    Number(grade) > 0 &&
    /\S+@\S+\.\S+/.test(signupEmail) &&
    signupPassword.length >= 4;

  return (
    <div className="min-h-full grid place-items-center px-5 py-10 pt-safe">
      <div className="w-full max-w-sm space-y-5">
        <div className="text-center">
          <div className="mx-auto size-16 rounded-3xl bg-gradient-to-br from-violet2 to-sky2 grid place-items-center text-white shadow-pop">
            <Sparkles size={28} strokeWidth={2.4} />
          </div>
          <h1 className="font-display text-2xl mt-4 dark:text-slate-100">
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {mode === 'login'
              ? 'Sign in to keep practicing.'
              : 'A few quick details and you can start practicing.'}
          </p>
        </div>

        <div className="bg-slate-100 dark:bg-slate-800 rounded-2xl p-1 flex gap-1">
          <TabButton active={mode === 'login'} onClick={() => { setMode('login'); setError(null); }}>Log in</TabButton>
          <TabButton active={mode === 'signup'} onClick={() => { setMode('signup'); setError(null); }}>Create account</TabButton>
        </div>

        {mode === 'login' ? (
          <form onSubmit={onLogin} className="card space-y-3">
            <Field label="Email" value={email} onChange={setEmail} type="email" autoComplete="email" autoFocus />
            <Field label="Password" value={password} onChange={setPassword} type="password" autoComplete="current-password" />
            {error && <Error msg={error} />}
            <button type="submit" disabled={busy || !loginValid} className="btn-primary w-full disabled:opacity-50">
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        ) : (
          <form onSubmit={onSignUp} className="card space-y-3">
            <Field label="First name" value={name} onChange={setName} autoComplete="given-name" autoFocus />
            <div className="grid grid-cols-2 gap-3">
              <Field label="Age" value={age} onChange={setAge} type="number" inputMode="numeric" />
              <Field label="Grade" value={grade} onChange={setGrade} type="number" inputMode="numeric" />
            </div>
            <Field label="Email" value={signupEmail} onChange={setSignupEmail} type="email" autoComplete="email" />
            <Field label="Password" value={signupPassword} onChange={setSignupPassword} type="password" autoComplete="new-password" hint="At least 4 characters" />
            <Field label="Class code (optional)" value={classCode} onChange={setClassCode} />
            {error && <Error msg={error} />}
            <button type="submit" disabled={busy || !signupValid} className="btn-primary w-full disabled:opacity-50">
              {busy ? 'Creating…' : 'Create account'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function TabButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex-1 rounded-xl py-2 text-sm font-bold transition ${
        active ? 'bg-white dark:bg-slate-900 text-violet2 shadow-soft' : 'text-slate-500 dark:text-slate-400'
      }`}
    >
      {children}
    </button>
  );
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
  autoComplete,
  autoFocus,
  inputMode,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  autoComplete?: string;
  autoFocus?: boolean;
  inputMode?: 'numeric' | 'text' | 'email';
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="text-xs font-bold text-slate-600 dark:text-slate-300">{label}</span>
      <input
        type={type}
        autoComplete={autoComplete}
        autoFocus={autoFocus}
        inputMode={inputMode}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-2xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 px-4 py-3 text-sm focus:outline-none focus:border-violet2"
      />
      {hint && <span className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 block">{hint}</span>}
    </label>
  );
}

function Error({ msg }: { msg: string }) {
  return <div className="text-sm text-rose font-semibold rounded-xl bg-rose/10 px-3 py-2">{msg}</div>;
}
