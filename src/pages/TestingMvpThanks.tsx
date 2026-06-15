import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { useTestingMvpLang } from '../lib/testingMvpLang';

export function TestingMvpThanks() {
  const nav = useNavigate();
  const { updateProfile } = useAuth();
  const { tr, dir } = useTestingMvpLang();
  const markedRef = useRef(false);

  // Mark the user as onboarded here, not in the summary click handler, so
  // the navigation from summary → thanks is never batched with a state update.
  useEffect(() => {
    if (markedRef.current) return;
    markedRef.current = true;
    console.log('[TestingMvp] TestingMvpThanks: marking user as onboarded');
    updateProfile({ questionnaireCompleted: true, guideSeen: true });
  }, [updateProfile]);

  return (
    <div
      className="min-h-full max-w-md mx-auto px-5 pt-safe pb-10 flex flex-col justify-center"
      dir={dir}
    >
      <div className="text-center mb-6">
        <div className="mx-auto size-16 rounded-3xl bg-gradient-to-br from-leaf to-sky2 grid place-items-center text-white shadow-pop mb-4">
          <Heart size={28} strokeWidth={2.4} />
        </div>
        <h1 className="font-display text-2xl dark:text-slate-100">{tr.thanks.title}</h1>
      </div>

      <div className="card mb-6">
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          {tr.thanks.body1}
        </p>
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed mt-2">
          {tr.thanks.body2}
        </p>
        <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mt-2">
          {tr.thanks.body3}
        </p>
      </div>

      <button
        onClick={() => nav('/', { replace: true })}
        className="btn-primary w-full"
      >
        {tr.thanks.homeBtn}
      </button>
    </div>
  );
}
