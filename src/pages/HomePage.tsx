import { useNavigate } from 'react-router-dom';
import { Flame, CheckCircle2, Target, Play, MessageCircleHeart, ArrowRight, Sparkles, Circle, Clock } from 'lucide-react';
import { useAuth } from '../lib/auth';
import type { PracticeHistoryItem } from '../lib/studentStore';

// MVP: one scenario only. Phase 4 fills this with the real practice.
const RECOMMENDED_PRACTICE = {
  title: 'Joining a group during break',
  description: 'Practice how to start a conversation naturally and confidently.',
};

export function HomePage() {
  const nav = useNavigate();
  const { student } = useAuth();
  if (!student) return null; // Gate guarantees this, but TS doesn't know.

  const focus = student.mainChallenge || student.focusAreas[0] || 'Building self-confidence';

  return (
    <div className="space-y-4 pt-4">
      <section>
        <h2 className="font-display text-2xl dark:text-slate-100">Hi, {student.name}</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Ready for a small practice today?
        </p>
      </section>

      <ProgressCard
        streak={student.streakDays}
        completed={student.completedPractices}
        focus={focus}
      />

      <FocusCard
        focusAreas={student.focusAreas}
        mainChallenge={student.mainChallenge}
        onViewProfile={() => nav('/profile-summary')}
      />

      <RecommendedPracticeCard onStart={() => nav('/practice')} />

      <QuickHelpCard onOpen={() => nav('/helper')} />

      <RecentPractices items={student.practiceHistory.slice(0, 5)} />
    </div>
  );
}

function ProgressCard({ streak, completed, focus }: { streak: number; completed: number; focus: string }) {
  return (
    <div className="card">
      <div className="grid grid-cols-2 gap-3">
        <Stat
          icon={<Flame size={18} strokeWidth={2.4} />}
          value={streak.toString()}
          label={streak === 1 ? 'day streak' : 'day streak'}
          accent="text-rose bg-rose/10"
        />
        <Stat
          icon={<CheckCircle2 size={18} strokeWidth={2.4} />}
          value={completed.toString()}
          label={completed === 1 ? 'practice done' : 'practices done'}
          accent="text-leaf bg-leaf/10"
        />
      </div>
      <div className="mt-3 flex items-center gap-2 text-sm">
        <Target size={14} className="text-violet2 shrink-0" />
        <span className="text-slate-500 dark:text-slate-400">Current focus:</span>
        <span className="font-semibold text-ink dark:text-slate-100 truncate">{focus}</span>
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

function FocusCard({
  focusAreas,
  mainChallenge,
  onViewProfile,
}: {
  focusAreas: string[];
  mainChallenge: string;
  onViewProfile: () => void;
}) {
  const items = focusAreas.length > 0 ? focusAreas : ['Self-confidence'];
  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-2">
        <Sparkles size={16} className="text-violet2" />
        <h3 className="text-xs uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400">
          Your current focus
        </h3>
      </div>
      {mainChallenge && (
        <div className="font-display text-lg dark:text-slate-100 mb-2">{mainChallenge}</div>
      )}
      <div className="flex flex-wrap gap-1.5 mb-3">
        {items.map((item) => (
          <span
            key={item}
            className="pill bg-violet2/10 text-violet2 dark:bg-violet2/20"
          >
            {item}
          </span>
        ))}
      </div>
      <button onClick={onViewProfile} className="text-sm font-bold text-violet2 inline-flex items-center gap-1 hover:gap-2 transition-all">
        View profile <ArrowRight size={14} />
      </button>
    </div>
  );
}

function RecommendedPracticeCard({ onStart }: { onStart: () => void }) {
  return (
    <div className="card bg-gradient-to-br from-violet2 to-sky2 text-white dark:shadow-none">
      <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-bold opacity-80">
        <Play size={14} />
        Recommended practice for today
      </div>
      <div className="font-display text-xl mt-2">{RECOMMENDED_PRACTICE.title}</div>
      <p className="text-sm opacity-90 mt-1 leading-relaxed">{RECOMMENDED_PRACTICE.description}</p>
      <button
        onClick={onStart}
        className="mt-4 w-full bg-white text-violet2 font-bold rounded-2xl py-3 inline-flex items-center justify-center gap-2 hover:bg-slate-50 transition active:scale-[0.98]"
      >
        Start practice <ArrowRight size={16} />
      </button>
    </div>
  );
}

function QuickHelpCard({ onOpen }: { onOpen: () => void }) {
  return (
    <button
      onClick={onOpen}
      className="card w-full text-start flex items-center gap-3 hover:shadow-pop transition"
    >
      <div className="size-11 shrink-0 rounded-2xl bg-sky2/15 dark:bg-sky2/20 grid place-items-center text-sky2">
        <MessageCircleHeart size={20} strokeWidth={2.4} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="font-display text-base dark:text-slate-100">Need help before a social situation?</div>
        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Ask the AI for a sentence starter or a suggested action.
        </div>
      </div>
      <ArrowRight size={16} className="text-slate-400 shrink-0" />
    </button>
  );
}

function RecentPractices({ items }: { items: PracticeHistoryItem[] }) {
  return (
    <section className="pt-2">
      <h3 className="text-xs uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 mb-2 px-1">
        Your recent practices
      </h3>
      {items.length === 0 ? (
        <div className="card text-center py-6">
          <Circle size={28} className="mx-auto text-slate-300 dark:text-slate-600" />
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
            No practices yet — your first one will show up here.
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-800/80 dark:backdrop-blur dark:border dark:border-slate-700/50 rounded-3xl shadow-soft dark:shadow-none divide-y divide-slate-100 dark:divide-slate-700">
          {items.map((item) => (
            <HistoryRow key={item.id} item={item} />
          ))}
        </div>
      )}
    </section>
  );
}

function HistoryRow({ item }: { item: PracticeHistoryItem }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <div className="size-9 shrink-0 rounded-full bg-leaf/15 grid place-items-center text-leaf">
        <CheckCircle2 size={16} strokeWidth={2.4} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold text-ink dark:text-slate-100 truncate">{item.title}</div>
        <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
          <Clock size={11} />
          {formatRelativeDate(item.date)}
        </div>
      </div>
    </div>
  );
}

function formatRelativeDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - d.getTime()) / 86_400_000);
  if (diffDays <= 0) return 'today';
  if (diffDays === 1) return 'yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  return d.toLocaleDateString();
}
