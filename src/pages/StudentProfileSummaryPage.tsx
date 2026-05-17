import { useNavigate, Navigate } from 'react-router-dom';
import { Target, Sparkles, Gauge, Play, Info } from 'lucide-react';
import { useAuth } from '../lib/auth';

const DIFFICULTY_LABEL: Record<string, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Challenging',
};

// MVP has one practice scenario. When more scenarios exist, derive this from
// `mainChallenge` / `focusAreas` instead of hard-coding.
const FIRST_PRACTICE = 'Joining a conversation during break';

export function StudentProfileSummaryPage() {
  const nav = useNavigate();
  const { student } = useAuth();

  // Belt-and-braces: route guards already prevent reaching this without a
  // completed questionnaire, but render-time safety here too.
  if (!student || !student.questionnaireCompleted) {
    return <Navigate to="/onboarding" replace />;
  }

  const focusAreas = student.focusAreas.length > 0 ? student.focusAreas : ['Self-confidence'];
  const mainChallenge = student.mainChallenge || focusAreas[0];

  return (
    <div className="min-h-full max-w-md mx-auto px-5 pt-safe pb-10 flex flex-col">
      <header className="text-center pt-6 pb-4">
        <div className="mx-auto size-16 rounded-3xl bg-gradient-to-br from-violet2 to-sky2 grid place-items-center text-white shadow-pop mb-3">
          <Sparkles size={28} strokeWidth={2.4} />
        </div>
        <h1 className="font-display text-2xl dark:text-slate-100">Your initial profile</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 px-2">
          Based on your answers, here's a starting point we can build on together.
        </p>
      </header>

      <main className="flex-1 space-y-3">
        <ProfileCard
          icon={<Target size={18} strokeWidth={2.4} />}
          label="Main practice focus"
          value={mainChallenge}
        />
        <ProfileCard
          icon={<Sparkles size={18} strokeWidth={2.4} />}
          label="Skills to improve"
          value={focusAreas.join(' · ')}
        />
        <ProfileCard
          icon={<Gauge size={18} strokeWidth={2.4} />}
          label="Starting level"
          value={DIFFICULTY_LABEL[student.preferredDifficulty] ?? 'Easy'}
        />
        <ProfileCard
          icon={<Play size={18} strokeWidth={2.4} />}
          label="First recommended practice"
          value={FIRST_PRACTICE}
        />

        <div className="rounded-2xl bg-sky2/10 dark:bg-sky2/15 border border-sky2/30 px-4 py-3 flex gap-3 items-start mt-2">
          <Info size={16} className="text-sky2 shrink-0 mt-0.5" />
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
            This isn't a diagnosis. It's just a starting point to personalize your practice — your profile updates as you go.
          </p>
        </div>
      </main>

      <div className="pt-5">
        <button onClick={() => nav('/guide', { replace: true })} className="btn-primary w-full">
          Continue to App Guide
        </button>
      </div>
    </div>
  );
}

function ProfileCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="card flex gap-4 items-center">
      <div className="size-12 shrink-0 rounded-2xl bg-violet2/10 dark:bg-violet2/15 grid place-items-center text-violet2">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-xs uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400">
          {label}
        </div>
        <div className="font-display text-base dark:text-slate-100 mt-0.5 break-words">{value}</div>
      </div>
    </div>
  );
}
