import { useNavigate } from 'react-router-dom';
import { ShieldCheck, MessageCircleHeart, TrendingUp } from 'lucide-react';
import { useAuth } from '../lib/auth';

interface GuideCard {
  icon: React.ReactNode;
  title: string;
  body: string;
  accent: string;
}

const CARDS: GuideCard[] = [
  {
    icon: <ShieldCheck size={22} strokeWidth={2.4} />,
    title: 'Practice in a safe space',
    body: 'Here, you can practice social situations without pressure or judgment.',
    accent: 'from-violet2 to-sky2',
  },
  {
    icon: <MessageCircleHeart size={22} strokeWidth={2.4} />,
    title: 'Get personal feedback',
    body: 'After each practice, you’ll get strengths, suggestions, and a sentence you can try next time.',
    accent: 'from-sky2 to-leaf',
  },
  {
    icon: <TrendingUp size={22} strokeWidth={2.4} />,
    title: 'Improve step by step',
    body: 'The app suggests practices and small missions based on your progress.',
    accent: 'from-leaf to-violet2',
  },
];

export function AppGuidePage() {
  const nav = useNavigate();
  const { updateProfile } = useAuth();

  function onContinue() {
    updateProfile({ guideSeen: true, firstLoginCompleted: true });
    nav('/', { replace: true });
  }

  return (
    <div className="min-h-full max-w-md mx-auto px-5 pt-safe pb-10 flex flex-col">
      <header className="text-center pt-6 pb-4">
        <h1 className="font-display text-2xl dark:text-slate-100">How the app works</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">A quick 30-second tour.</p>
      </header>

      <main className="flex-1 space-y-3">
        {CARDS.map((c) => (
          <div key={c.title} className="card flex gap-4 items-start">
            <div
              className={`size-12 shrink-0 rounded-2xl bg-gradient-to-br ${c.accent} grid place-items-center text-white shadow-pop`}
            >
              {c.icon}
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-base dark:text-slate-100">{c.title}</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mt-1">{c.body}</p>
            </div>
          </div>
        ))}
      </main>

      <div className="pt-5">
        <button onClick={onContinue} className="btn-primary w-full">
          Go to Home
        </button>
      </div>
    </div>
  );
}
