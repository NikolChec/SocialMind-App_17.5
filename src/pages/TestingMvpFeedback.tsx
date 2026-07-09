import { useEffect, useRef } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { CheckCircle2, Lightbulb } from 'lucide-react';
import { getLatestTestingMvpSession, markLatestTestingMvpFeedbackViewed } from '../lib/testingMvpStore';
import { useTestingMvpLang } from '../lib/testingMvpLang';

export function TestingMvpFeedback() {
  const nav = useNavigate();
  const { tr, dir } = useTestingMvpLang();
  const markedRef = useRef(false);

  useEffect(() => {
    if (markedRef.current) return;
    markedRef.current = true;
    markLatestTestingMvpFeedbackViewed();
  }, []);

  const session = getLatestTestingMvpSession();

  if (!session) {
    console.warn('[TestingMvp] TestingMvpFeedback: no session found, redirecting to home');
    return <Navigate to="/testing-mvp/home" replace />;
  }

  console.log('[TestingMvp] TestingMvpFeedback loaded', {
    sessionId: session.sessionId,
    assignedScenarioId: session.assignedScenarioId,
    responseLength: session.responseText?.length ?? 0,
    usedDontKnow: session.usedDontKnow,
    status: session.status,
  });

  const { usedDontKnow, responseText, assignedScenarioId } = session;
  const hasResponse = Boolean(responseText && responseText.trim().length > 0);
  const showScenarioFeedback = hasResponse && !usedDontKnow;

  const { title, body } = showScenarioFeedback
    ? (tr.feedback.scenarios[assignedScenarioId ?? ''] ?? {
        title: tr.feedback.scenarios['start_conversation_hallway']?.title ?? tr.feedback.fallback.title,
        body: tr.feedback.fallback.body,
      })
    : tr.feedback.fallback;

  const gradientClass = showScenarioFeedback ? 'from-leaf to-sky2' : 'from-sun to-leaf';
  const icon = showScenarioFeedback ? (
    <CheckCircle2 size={28} strokeWidth={2.4} />
  ) : (
    <Lightbulb size={28} strokeWidth={2.4} />
  );

  return (
    <div className="min-h-full max-w-md mx-auto px-5 pt-safe pb-10 flex flex-col" dir={dir}>
      <header className="text-center pt-6 pb-4">
        <div
          className={`mx-auto size-16 rounded-3xl bg-gradient-to-br ${gradientClass} grid place-items-center text-white shadow-pop mb-3`}
        >
          {icon}
        </div>
        <h1 className="font-display text-2xl dark:text-slate-100">{title}</h1>
      </header>

      <main className="flex-1">
        <div className="card">
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{body}</p>
        </div>
      </main>

      <div className="pt-5">
        <button
          onClick={() => nav('/testing-mvp/summary', { replace: true })}
          className="btn-primary w-full"
        >
          {tr.feedback.continueBtn}
        </button>
      </div>
    </div>
  );
}
