import { useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { startRepeatTestingMvpSession } from '../lib/testingMvpStore';

export function TestingMvpHome() {
  const nav = useNavigate();
  const { student } = useAuth();

  function handleStartAgain() {
    const session = startRepeatTestingMvpSession();
    console.log('[TestingMvp] TestingMvpHome: starting repeat session', {
      sessionId: session.sessionId,
      assignedScenarioId: session.assignedScenarioId,
    });
    nav('/testing-mvp/scenario');
  }

  return (
    <div className="min-h-full max-w-md mx-auto px-5 pt-safe pb-10 flex flex-col" dir="rtl">
      <header className="pt-6 pb-2 text-center">
        <div className="mx-auto size-12 rounded-2xl bg-gradient-to-br from-violet2 to-sky2 grid place-items-center text-white shadow-pop mb-3">
          <Sparkles size={20} strokeWidth={2.4} />
        </div>
        <div className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-4">
          SocialMind
        </div>
        <h1 className="font-display text-2xl dark:text-slate-100">
          {student ? `שלום, ${student.name}` : 'שלום'}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
          סיימת את התרגול. אפשר לסגור את המסך או להתחיל תרגול נוסף.
        </p>
      </header>

      <main className="flex-1 flex flex-col gap-3 pt-6">
        <div className="card">
          <h2 className="font-display text-lg dark:text-slate-100 mb-2">רוצה לנסות עוד סיטואציה?</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            נפתח לך סיטואציה חדשה לתרגול, בלי שאלות נוספות.
          </p>
          <button onClick={handleStartAgain} className="btn-primary w-full">
            להתחיל תרגול נוסף
          </button>
        </div>

        <button onClick={() => nav('/testing-mvp/thanks')} className="btn-ghost w-full">
          חזרה למסך תודה
        </button>
      </main>
    </div>
  );
}
