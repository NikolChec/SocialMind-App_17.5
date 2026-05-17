import { useEffect, useMemo, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, Lightbulb, MessageSquareQuote, ArrowRight, Home, RotateCcw, PartyPopper } from 'lucide-react';
import { analyzeConversation, PRACTICE_SCENARIO, type PracticeTurn } from '../lib/practiceAi';
import { recordPractice } from '../lib/studentStore';
import { useAuth } from '../lib/auth';

interface LocationState {
  conversation?: PracticeTurn[];
}

export function PracticeFeedbackPage() {
  const nav = useNavigate();
  const location = useLocation();
  const { refresh } = useAuth();
  const conversation: PracticeTurn[] = (location.state as LocationState | null)?.conversation ?? [];

  const feedback = useMemo(() => analyzeConversation(conversation), [conversation]);

  // Record the practice exactly once. Even if React-Strict-Mode double-mounts
  // us in dev, this ref guard prevents a duplicate history entry.
  const recordedRef = useRef(false);
  useEffect(() => {
    if (recordedRef.current) return;
    recordedRef.current = true;
    recordPractice({
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      title: PRACTICE_SCENARIO.title,
      feedbackSummary: feedback.didWell,
    });
    refresh();
  }, [feedback.didWell, refresh]);

  return (
    <div className="min-h-full max-w-md mx-auto px-5 pt-safe pb-10 flex flex-col">
      <header className="text-center pt-6 pb-4">
        <div className="mx-auto size-16 rounded-3xl bg-gradient-to-br from-leaf to-sky2 grid place-items-center text-white shadow-pop mb-3">
          <PartyPopper size={28} strokeWidth={2.4} />
        </div>
        <h1 className="font-display text-2xl dark:text-slate-100">Great job completing the practice</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Here's how it went — and one thing to try next time.
        </p>
      </header>

      <main className="flex-1 space-y-3">
        <FeedbackCard
          icon={<CheckCircle2 size={18} strokeWidth={2.4} />}
          accent="bg-leaf/15 text-leaf"
          label="What you did well"
          body={feedback.didWell}
        />
        <FeedbackCard
          icon={<Lightbulb size={18} strokeWidth={2.4} />}
          accent="bg-sun/15 text-sun"
          label="What you can improve"
          body={feedback.improve}
        />
        <FeedbackCard
          icon={<MessageSquareQuote size={18} strokeWidth={2.4} />}
          accent="bg-violet2/15 text-violet2"
          label="A sentence you can try"
          body={feedback.sentence}
          emphasis
        />
        <FeedbackCard
          icon={<ArrowRight size={18} strokeWidth={2.4} />}
          accent="bg-sky2/15 text-sky2"
          label="Next step"
          body={feedback.nextStep}
        />
      </main>

      <div className="pt-5 space-y-2">
        <button
          onClick={() => nav('/practice', { replace: true })}
          className="btn-primary w-full"
        >
          <RotateCcw size={16} /> Try another practice
        </button>
        <button
          onClick={() => nav('/', { replace: true })}
          className="btn-ghost w-full"
        >
          <Home size={16} /> Back to home
        </button>
      </div>
    </div>
  );
}

function FeedbackCard({
  icon,
  accent,
  label,
  body,
  emphasis,
}: {
  icon: React.ReactNode;
  accent: string;
  label: string;
  body: string;
  emphasis?: boolean;
}) {
  return (
    <div className="card flex gap-4 items-start">
      <div className={`size-11 shrink-0 rounded-2xl grid place-items-center ${accent}`}>{icon}</div>
      <div className="min-w-0 flex-1">
        <div className="text-xs uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 mb-1">
          {label}
        </div>
        <div
          className={
            emphasis
              ? 'font-display text-base text-ink dark:text-slate-100 leading-relaxed'
              : 'text-sm text-slate-700 dark:text-slate-300 leading-relaxed'
          }
        >
          {body}
        </div>
      </div>
    </div>
  );
}
