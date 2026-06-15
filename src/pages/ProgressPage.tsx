import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, TrendingUp } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { getTestingMvpSessions, startRepeatTestingMvpSession, type TestingMvpSession } from '../lib/testingMvpStore';

// ─── Mission definitions ──────────────────────────────────────────────────────

const MISSIONS = [
  'להשלים תרגול קצר אחד',
  'לנסות לכתוב תשובה בעצמי',
  'לקרוא את המשוב בסוף התרגול',
];

function todayDateKey(): string {
  return `socialmind_testing_mvp_daily_missions_${new Date().toISOString().slice(0, 10)}`;
}

function loadMissionState(): boolean[] {
  try {
    const raw = localStorage.getItem(todayDateKey());
    if (!raw) return MISSIONS.map(() => false);
    const parsed = JSON.parse(raw) as boolean[];
    return Array.isArray(parsed) && parsed.length === MISSIONS.length
      ? parsed
      : MISSIONS.map(() => false);
  } catch {
    return MISSIONS.map(() => false);
  }
}

function saveMissionState(state: boolean[]): void {
  localStorage.setItem(todayDateKey(), JSON.stringify(state));
}

// ─── Stats computation ────────────────────────────────────────────────────────

function computeStats(sessions: TestingMvpSession[]) {
  const completed = sessions.filter((s) => s.status === 'completed');

  const uniqueSituations = new Set(
    completed.map((s) => s.assignedScenarioId).filter(Boolean),
  );

  const completedDates = new Set(
    completed.filter((s) => s.completedAt).map((s) => s.completedAt!.slice(0, 10)),
  );
  let streak = 0;
  const cursor = new Date();
  while (completedDates.has(cursor.toISOString().slice(0, 10))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  return { completedCount: completed.length, situationsCount: uniqueSituations.size, streak };
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export function ProgressPage() {
  const nav = useNavigate();
  const { student } = useAuth();
  const [missionState, setMissionState] = useState<boolean[]>(() => loadMissionState());

  if (!student) return null;

  const sessions = getTestingMvpSessions();
  const { completedCount, situationsCount, streak } = computeStats(sessions);

  function toggleMission(idx: number) {
    setMissionState((prev) => {
      const next = [...prev];
      next[idx] = !next[idx];
      saveMissionState(next);
      return next;
    });
  }

  function handleStart() {
    startRepeatTestingMvpSession();
    nav('/testing-mvp/scenario');
  }

  return (
    <div className="space-y-4 pt-2" dir="rtl">

      {/* Hero — leaf/mint tinted (distinct identity for progress tab) */}
      <div className="rounded-3xl bg-gradient-to-br from-leaf/15 to-sky2/10 dark:from-leaf/15 dark:to-sky2/10 border border-leaf/20 dark:border-leaf/15 p-5">
        <div className="size-11 rounded-2xl bg-leaf/15 dark:bg-leaf/20 grid place-items-center mb-3">
          <TrendingUp size={20} strokeWidth={2.4} className="text-leaf" />
        </div>
        <h2 className="font-display text-xl dark:text-slate-100 mb-1">ההתקדמות שלך</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          כל תרגול קטן הוא צעד קדימה.
        </p>
      </div>

      {/* Stats — 3 coloured tiles side by side */}
      <div className="card">
        <h3 className="font-display text-base dark:text-slate-100 mb-3">הסיכום שלי</h3>
        <div className="grid grid-cols-3 gap-2.5">
          <StatTile value={completedCount} label="תרגולים" bgClass="bg-leaf/10 dark:bg-leaf/15" textClass="text-leaf" />
          <StatTile value={situationsCount} label="סיטואציות" bgClass="bg-violet2/10 dark:bg-violet2/15" textClass="text-violet2" />
          <StatTile value={streak} label="ימים רצוף" bgClass="bg-rose/10 dark:bg-rose/15" textClass="text-rose" />
        </div>
      </div>

      {/* Daily missions */}
      <div className="card">
        <div className="mb-3">
          <h3 className="font-display text-base dark:text-slate-100">היעדים שלי להיום</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            אפשר לסמן צעדים קטנים במהלך היום.
          </p>
        </div>
        <div className="space-y-2">
          {MISSIONS.map((label, idx) => (
            <MissionRow
              key={idx}
              label={label}
              done={missionState[idx] ?? false}
              onToggle={() => toggleMission(idx)}
            />
          ))}
        </div>
      </div>

      {/* Motivation card */}
      <div className="card bg-gradient-to-br from-violet2/5 to-sky2/5 dark:from-violet2/10 dark:to-sky2/10">
        <h3 className="font-display text-base dark:text-slate-100 mb-1.5">כל צעד קטן בונה ביטחון</h3>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
          גם תרגול קצר יכול לעזור להרגיש יותר מוכנים בסיטואציות חברתיות.
        </p>
        <button onClick={handleStart} className="btn-primary w-full">
          להתחיל תרגול נוסף
        </button>
      </div>

    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatTile({
  value,
  label,
  bgClass,
  textClass,
}: {
  value: number;
  label: string;
  bgClass: string;
  textClass: string;
}) {
  return (
    <div className={`rounded-2xl ${bgClass} p-3 flex flex-col items-center gap-1`}>
      <span className={`font-display text-3xl leading-none ${textClass}`}>{value}</span>
      <span className="text-xs text-slate-500 dark:text-slate-400 text-center leading-tight">{label}</span>
    </div>
  );
}

function MissionRow({
  label,
  done,
  onToggle,
}: {
  label: string;
  done: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl border-2 text-start transition active:scale-[0.99] ${
        done
          ? 'bg-leaf/10 border-leaf/30 dark:bg-leaf/10 dark:border-leaf/25'
          : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-violet2/40 hover:bg-violet2/5 dark:hover:bg-violet2/5'
      }`}
    >
      <div
        className={`size-6 shrink-0 rounded-full grid place-items-center transition ${
          done
            ? 'bg-leaf text-white'
            : 'border-2 border-slate-300 dark:border-slate-600'
        }`}
      >
        {done && <CheckCircle2 size={13} strokeWidth={3} />}
      </div>
      <span
        className={`text-sm font-semibold leading-snug flex-1 ${
          done
            ? 'text-slate-500 dark:text-slate-400'
            : 'text-slate-700 dark:text-slate-200'
        }`}
      >
        {label}
      </span>
    </button>
  );
}
