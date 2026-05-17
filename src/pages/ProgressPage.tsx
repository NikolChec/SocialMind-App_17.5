import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import confetti from 'canvas-confetti';
import {
  Flame,
  CheckCircle2,
  Check,
  Target,
  Sparkles,
  Trophy,
  MessageCircleHeart,
  Hand,
  Heart,
  Smile,
  Play,
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { getDailyMissionsState, toggleDailyMission } from '../lib/studentStore';

interface DailyMission {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  accent: string;
}

const DAILY_MISSIONS: DailyMission[] = [
  {
    id: 'complete_practice',
    title: 'Complete one practice',
    description: 'Open the practice screen and finish a full conversation today.',
    icon: <Play size={16} strokeWidth={2.4} />,
    accent: 'bg-violet2/15 text-violet2',
  },
  {
    id: 'try_starter',
    title: 'Try one conversation starter',
    description: 'Use a line like "Hey, what are you talking about?" in real life today.',
    icon: <MessageCircleHeart size={16} strokeWidth={2.4} />,
    accent: 'bg-sky2/15 text-sky2',
  },
  {
    id: 'reflect',
    title: 'Write how you felt',
    description: 'After a social situation, jot one sentence about how it went.',
    icon: <Heart size={16} strokeWidth={2.4} />,
    accent: 'bg-rose/15 text-rose',
  },
  {
    id: 'ask_question',
    title: 'Ask one question in class',
    description: 'Raise your hand once, even for a small thing.',
    icon: <Hand size={16} strokeWidth={2.4} />,
    accent: 'bg-sun/15 text-amber-700 dark:text-sun',
  },
  {
    id: 'say_hi',
    title: 'Say hello to someone new',
    description: 'A classmate, a neighbor, anyone. One "hi" counts.',
    icon: <Smile size={16} strokeWidth={2.4} />,
    accent: 'bg-leaf/15 text-leaf',
  },
];

interface Achievement {
  id: string;
  label: string;
  detail: string;
  earned: boolean;
}

function buildAchievements(completed: number, streak: number, questionnaireCompleted: boolean): Achievement[] {
  return [
    {
      id: 'started',
      label: 'Profile started',
      detail: 'Finished onboarding',
      earned: questionnaireCompleted,
    },
    {
      id: 'first_practice',
      label: 'First practice',
      detail: 'Completed your first practice',
      earned: completed >= 1,
    },
    {
      id: 'streak_3',
      label: '3-day streak',
      detail: 'Practiced 3 days in a row',
      earned: streak >= 3,
    },
    {
      id: 'five_practices',
      label: '5 practices',
      detail: 'Finished 5 practices total',
      earned: completed >= 5,
    },
  ];
}

export function ProgressPage() {
  const nav = useNavigate();
  const { student } = useAuth();
  const [missionState, setMissionState] = useState<Record<string, boolean>>(() => getDailyMissionsState());

  if (!student) return null;

  const achievements = buildAchievements(
    student.completedPractices,
    student.streakDays,
    student.questionnaireCompleted,
  );
  const earnedCount = achievements.filter((a) => a.earned).length;

  return (
    <div className="space-y-4 pt-2">
      <StatsBlock
        streak={student.streakDays}
        completed={student.completedPractices}
        focus={student.mainChallenge || student.focusAreas[0] || 'Building self-confidence'}
        focusAreas={student.focusAreas}
      />

      <section>
        <h2 className="text-xs uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 mb-2 px-1">
          Today's missions
        </h2>
        <div className="space-y-2">
          {DAILY_MISSIONS.map((m) => (
            <MissionRow
              key={m.id}
              mission={m}
              done={!!missionState[m.id]}
              onToggle={() => setMissionState(toggleDailyMission(m.id))}
            />
          ))}
        </div>
        <button
          onClick={() => nav('/practice')}
          className="btn-primary w-full mt-3"
        >
          Start a practice
        </button>
      </section>

      <section>
        <div className="flex items-center justify-between mb-2 px-1">
          <h2 className="text-xs uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400">
            Achievements
          </h2>
          <span className="text-xs font-bold text-violet2">{earnedCount} / {achievements.length}</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {achievements.map((a) => <AchievementCard key={a.id} achievement={a} />)}
        </div>
      </section>
    </div>
  );
}

function StatsBlock({
  streak,
  completed,
  focus,
  focusAreas,
}: {
  streak: number;
  completed: number;
  focus: string;
  focusAreas: string[];
}) {
  const items = focusAreas.length > 0 ? focusAreas : ['Self-confidence'];
  return (
    <div className="card">
      <div className="grid grid-cols-2 gap-3">
        <Stat
          icon={<Flame size={18} strokeWidth={2.4} />}
          value={streak.toString()}
          label="day streak"
          accent="bg-rose/15 text-rose"
        />
        <Stat
          icon={<CheckCircle2 size={18} strokeWidth={2.4} />}
          value={completed.toString()}
          label={completed === 1 ? 'practice' : 'practices'}
          accent="bg-leaf/15 text-leaf"
        />
      </div>
      <div className="mt-3 flex items-center gap-2 text-sm">
        <Target size={14} className="text-violet2 shrink-0" />
        <span className="text-slate-500 dark:text-slate-400">Current focus:</span>
        <span className="font-semibold text-ink dark:text-slate-100 truncate">{focus}</span>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {items.map((it) => (
          <span key={it} className="pill bg-violet2/10 text-violet2 dark:bg-violet2/20">{it}</span>
        ))}
      </div>
    </div>
  );
}

function Stat({ icon, value, label, accent }: { icon: React.ReactNode; value: string; label: string; accent: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className={`size-10 shrink-0 rounded-2xl grid place-items-center ${accent}`}>{icon}</div>
      <div className="min-w-0">
        <div className="font-display text-2xl leading-none dark:text-slate-100">{value}</div>
        <div className="text-[11px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 mt-0.5">
          {label}
        </div>
      </div>
    </div>
  );
}

function MissionRow({
  mission,
  done,
  onToggle,
}: {
  mission: DailyMission;
  done: boolean;
  onToggle: () => void;
}) {
  const checkRef = useRef<HTMLButtonElement>(null);
  const [justCompleted, setJustCompleted] = useState(false);

  function onClick() {
    onToggle();
    if (!done) {
      celebrate(checkRef.current);
      setJustCompleted(true);
      setTimeout(() => setJustCompleted(false), 800);
    }
  }

  return (
    <article className={`card !p-4 transition ${done ? 'opacity-70' : ''}`}>
      <div className="flex items-start gap-3">
        <button
          ref={checkRef}
          onClick={onClick}
          aria-label={done ? 'Mark not done' : 'Mark done'}
          className={`relative mt-0.5 size-7 shrink-0 rounded-full grid place-items-center transition ${
            done
              ? 'bg-leaf text-white'
              : 'bg-white dark:bg-slate-700 border-2 border-slate-300 dark:border-slate-600 hover:border-violet2'
          } ${justCompleted ? 'mission-celebrate' : ''}`}
        >
          {done && <Check size={16} strokeWidth={3} />}
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <div className={`size-7 shrink-0 rounded-xl grid place-items-center ${mission.accent}`}>
              {mission.icon}
            </div>
            <h3 className={`font-display text-sm dark:text-slate-100 ${done ? 'line-through' : ''}`}>
              {mission.title}
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
            {mission.description}
          </p>
        </div>
      </div>
    </article>
  );
}

function AchievementCard({ achievement }: { achievement: Achievement }) {
  return (
    <div
      className={`rounded-2xl p-3 border-2 transition ${
        achievement.earned
          ? 'bg-gradient-to-br from-sun/20 to-rose/15 border-sun/40 dark:border-sun/30'
          : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 opacity-60'
      }`}
    >
      <div className={`size-9 rounded-full grid place-items-center mb-2 ${achievement.earned ? 'bg-sun text-white shadow-pop' : 'bg-slate-200 dark:bg-slate-700 text-slate-400'}`}>
        {achievement.earned ? <Trophy size={16} strokeWidth={2.4} /> : <Sparkles size={16} strokeWidth={2.4} />}
      </div>
      <div className="font-display text-sm dark:text-slate-100">{achievement.label}</div>
      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{achievement.detail}</div>
    </div>
  );
}

function celebrate(origin: HTMLElement | null) {
  const rect = origin?.getBoundingClientRect();
  const xy = rect
    ? {
        x: (rect.left + rect.width / 2) / window.innerWidth,
        y: (rect.top + rect.height / 2) / window.innerHeight,
      }
    : { x: 0.5, y: 0.5 };
  confetti({
    particleCount: 80,
    spread: 80,
    startVelocity: 35,
    decay: 0.92,
    scalar: 0.9,
    origin: xy,
    colors: ['#8b5cf6', '#a78bfa', '#38bdf8', '#34d399', '#fbbf24', '#fb7185'],
    disableForReducedMotion: true,
  });
}
