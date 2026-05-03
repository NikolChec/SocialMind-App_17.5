import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import i18next from 'i18next';
import confetti from 'canvas-confetti';
import { Check, Sparkles, Zap, Trash2 } from 'lucide-react';
import type { ChildMission } from '@socialmind/shared';
import { api } from '../lib/api';

function celebrate(originEl: HTMLElement | null) {
  // Burst from the checkbox position so the confetti feels anchored to the action.
  const rect = originEl?.getBoundingClientRect();
  const origin = rect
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
    origin,
    colors: ['#8b5cf6', '#a78bfa', '#38bdf8', '#34d399', '#fbbf24', '#fb7185'],
    disableForReducedMotion: true,
  });
}

function missionTitle(m: ChildMission, t: (k: string) => string): string {
  if (m.source_scenario) {
    const key = `missions.template.${m.source_scenario}.title`;
    if (i18next.exists(key)) return t(key);
  }
  return m.title;
}
function missionDescription(m: ChildMission, t: (k: string) => string): string {
  if (m.source_scenario) {
    const key = `missions.template.${m.source_scenario}.description`;
    if (i18next.exists(key)) return t(key);
  }
  return m.description;
}

function isToday(iso: string | null): boolean {
  if (!iso) return false;
  const d = new Date(iso);
  const now = new Date();
  return d.toDateString() === now.toDateString();
}

export function MissionsPage() {
  const { t } = useTranslation();
  const [missions, setMissions] = useState<ChildMission[] | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    api.missions().then(setMissions);
  }, []);

  async function toggle(m: ChildMission, reflection?: string) {
    setBusyId(m.id);
    try {
      await api.completeMission(m.id, reflection);
      const fresh = await api.missions();
      setMissions(fresh);
    } finally {
      setBusyId(null);
    }
  }

  async function remove(m: ChildMission) {
    if (!confirm(t('missions.confirm_delete'))) return;
    setBusyId(m.id);
    try {
      await api.deleteMission(m.id);
      setMissions((prev) => (prev ?? []).filter((x) => x.id !== m.id));
    } finally {
      setBusyId(null);
    }
  }

  if (missions === null) return <div className="text-slate-500 text-sm">{t('common.loading')}</div>;
  if (missions.length === 0) return <div className="card text-sm text-slate-600">{t('missions.empty')}</div>;

  const today = missions.filter((m) => isToday(m.assigned_at) || (!m.completed_at && (!m.due_date || new Date(m.due_date) >= new Date())));
  const other = missions.filter((m) => !today.includes(m));

  return (
    <div className="space-y-6">
      <section className="card bg-gradient-to-br from-sun/15 to-rose/15 border border-sun/30 dark:from-sun/10 dark:to-rose/10">
        <div className="flex items-center gap-2">
          <Sparkles className="text-sun" />
          <h2 className="font-display text-base dark:text-slate-100">{t('missions.today_title')}</h2>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{t('missions.today_subtitle')}</p>
      </section>

      <section className="space-y-3">
        {today.map((m) => (
          <MissionCard key={m.id} mission={m} busy={busyId === m.id} onToggle={toggle} onDelete={remove} />
        ))}
      </section>

      {other.length > 0 && (
        <section>
          <h3 className="font-display text-sm text-slate-500 dark:text-slate-400 px-1 mb-2">{t('missions.earlier')}</h3>
          <div className="space-y-3">
            {other.map((m) => (
              <MissionCard key={m.id} mission={m} busy={busyId === m.id} onToggle={toggle} onDelete={remove} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function MissionCard({
  mission,
  busy,
  onToggle,
  onDelete,
}: {
  mission: ChildMission;
  busy: boolean;
  onToggle: (m: ChildMission, reflection?: string) => void;
  onDelete: (m: ChildMission) => void;
}) {
  const { t } = useTranslation();
  const [showReflect, setShowReflect] = useState(false);
  const [reflection, setReflection] = useState('');
  const [justCompleted, setJustCompleted] = useState(false);
  const checkRef = useRef<HTMLButtonElement>(null);

  const done = !!mission.completed_at;
  const diffColor = {
    easy: 'bg-leaf/15 text-leaf',
    medium: 'bg-sun/20 text-amber-700',
    hard: 'bg-rose/15 text-rose',
  }[mission.difficulty];

  function onCheckClick() {
    if (done) {
      onToggle(mission);
      return;
    }
    // If the reflection sheet is already open, the explicit "Save" button handles celebration.
    if (showReflect) return;
    setShowReflect(true);
  }

  function completeWithReflection() {
    celebrate(checkRef.current);
    setJustCompleted(true);
    onToggle(mission, reflection.trim() || undefined);
    setShowReflect(false);
    setReflection('');
    setTimeout(() => setJustCompleted(false), 800);
  }

  return (
    <article className={`card transition ${done ? 'opacity-70' : ''}`}>
      <div className="flex items-start gap-3">
        <button
          ref={checkRef}
          onClick={onCheckClick}
          disabled={busy}
          className={`relative mt-0.5 size-7 rounded-full grid place-items-center shrink-0 transition ${
            done
              ? 'bg-leaf text-white'
              : 'bg-white dark:bg-slate-700 border-2 border-slate-300 dark:border-slate-600 hover:border-violet2'
          } ${busy ? 'opacity-50' : ''} ${justCompleted ? 'mission-celebrate' : ''}`}
          aria-label={done ? t('missions.mark_not_done') : t('missions.mark_done')}
        >
          {done && <Check size={16} strokeWidth={3} />}
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className={`font-display text-base dark:text-slate-100 flex-1 ${done ? 'line-through' : ''}`}>{missionTitle(mission, t)}</h3>
            <button
              type="button"
              onClick={() => onDelete(mission)}
              disabled={busy}
              aria-label={t('missions.delete')}
              title={t('missions.delete')}
              className="size-7 grid place-items-center rounded-full text-slate-400 hover:text-rose hover:bg-rose/10 disabled:opacity-50 shrink-0"
            >
              <Trash2 size={14} />
            </button>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{missionDescription(mission, t)}</p>
          <div className="flex items-center gap-2 mt-3 flex-wrap">
            <span className={`pill ${diffColor}`}>{t(`missions.diff_${mission.difficulty}`)}</span>
            <span className="pill bg-violet2/10 text-violet2">
              <Zap size={12} fill="currentColor" /> {t('missions.xp', { n: mission.xp })}
            </span>
          </div>

          {mission.child_reflection && done && (
            <div className="mt-3 rounded-2xl bg-softbg dark:bg-slate-900/60 p-3 text-sm italic text-slate-700 dark:text-slate-300">
              "{mission.child_reflection}"
            </div>
          )}

          {showReflect && !done && (
            <div className="mt-3 space-y-2">
              <textarea
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                placeholder={t('missions.reflect_placeholder')}
                rows={2}
                className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 px-3 py-2 text-sm focus:outline-none focus:border-violet2 resize-none"
              />
              <button
                onClick={completeWithReflection}
                disabled={busy}
                className="btn-primary text-sm py-2 px-4 disabled:opacity-50"
              >
                {t('missions.save')}
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
