import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Flame, Star, Trophy, Quote } from 'lucide-react';
import type { ChildRecap } from '@socialmind/shared';
import { api } from '../lib/api';

function formatDate(iso: string, t: (k: string) => string): string {
  const d = new Date(iso);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  if (sameDay) return t('common.today');
  const yest = new Date(now); yest.setDate(now.getDate() - 1);
  if (d.toDateString() === yest.toDateString()) return t('common.yesterday');
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function RecapPage() {
  const { t } = useTranslation();
  const [data, setData] = useState<ChildRecap | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.recap()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-slate-500 text-sm">{t('common.loading')}</div>;
  if (!data) return null;

  return (
    <div className="space-y-5">
      <section className="rounded-3xl p-5 bg-gradient-to-br from-violet2 to-sky2 text-white shadow-pop">
        <div className="text-sm/5 opacity-90">{t('recap.welcome')}</div>
        <div className="font-display text-3xl">{data.child.display_name}</div>
        <div className="mt-4 grid grid-cols-3 gap-3">
          <Stat icon={<Flame size={18} />} label={t('recap.stat_streak')} value={data.streak_days} />
          <Stat icon={<Trophy size={18} />} label={t('recap.stat_missions')} value={data.total_missions_done} />
          <Stat icon={<Star size={18} />} label={t('recap.stat_sessions')} value={data.total_sessions} />
        </div>
      </section>

      <section>
        <h2 className="font-display text-lg mb-2 px-1 dark:text-slate-100">{t('recap.section_title')}</h2>
        {data.highlights.length === 0 ? (
          <div className="card text-sm text-slate-600 dark:text-slate-300">{t('recap.no_sessions')}</div>
        ) : (
          <div className="space-y-4">
            {data.highlights.map((h) => (
              <article key={h.session_id} className="card">
                <div className="flex items-center justify-between mb-2 gap-2">
                  <span className="pill bg-violet2/10 text-violet2 truncate">{t(`scenarios.${h.scenario}`)}</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold whitespace-nowrap">{formatDate(h.date, t)}</span>
                </div>

                <h3 className="font-display text-base mb-3 dark:text-slate-100">{t('recap.good_parts')}</h3>
                <ul className="space-y-2">
                  {h.good_parts.map((g, i) => (
                    <li key={i} className="flex gap-2 text-sm dark:text-slate-200">
                      <span className="mt-0.5 size-5 rounded-full bg-leaf/15 text-leaf grid place-items-center shrink-0">
                        <Star size={12} fill="currentColor" />
                      </span>
                      <span>{t(`recap.good.${g.key}`, g.params ?? {})}</span>
                    </li>
                  ))}
                </ul>

                {h.ai_quote && (
                  <div className="mt-4 rounded-2xl bg-softbg dark:bg-slate-900/60 p-3 flex gap-2 items-start">
                    <Quote size={16} className="text-violet2 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="text-[10px] uppercase tracking-wider text-violet2 font-bold mb-0.5">
                        {t('recap.ai_quote_label')}
                      </div>
                      <p className="text-sm italic text-slate-700 dark:text-slate-300">"{h.ai_quote}"</p>
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-white/15 backdrop-blur px-3 py-3 text-center">
      <div className="flex items-center justify-center gap-1 opacity-90">{icon}</div>
      <div className="font-display text-2xl leading-none mt-1">{value}</div>
      <div className="text-[10px] uppercase tracking-wider opacity-80 mt-1">{label}</div>
    </div>
  );
}
