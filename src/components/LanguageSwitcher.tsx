import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Languages, Check } from 'lucide-react';
import { LANGS, type LangCode } from '../i18n';
import { api, getToken } from '../lib/api';

const SHORT: Record<LangCode, string> = { en: 'EN', he: 'HE', ru: 'RU' };

export function LanguageSwitcher({ variant = 'compact' }: { variant?: 'compact' | 'inline' }) {
  const { i18n, t } = useTranslation();
  const current = (LANGS.includes(i18n.language as LangCode) ? i18n.language : 'en') as LangCode;
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  function change(code: LangCode) {
    i18n.changeLanguage(code);
    setOpen(false);
    if (getToken()) {
      api.setLang(code).catch(() => {});
    }
  }

  function langClass(code: LangCode, active: boolean): string {
    const baseWeight = code === 'ru' ? 'font-extrabold' : 'font-bold';
    return `${baseWeight} ${active ? 'text-violet2' : 'text-ink dark:text-slate-100'}`;
  }

  if (variant === 'inline') {
    return (
      <div className="space-y-2">
        {LANGS.map((code) => {
          const active = current === code;
          return (
            <button
              key={code}
              type="button"
              onClick={() => change(code)}
              className={`w-full flex items-center justify-between rounded-2xl px-4 py-3 transition border ${
                active
                  ? 'border-violet2 bg-violet2/5'
                  : 'border-slate-200 bg-white hover:border-violet2/40'
              }`}
            >
              <span className={`text-sm ${langClass(code, active)}`}>{t(`language.${code}`)}</span>
              {active && <Check size={16} className="text-violet2" />}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="relative inline-block" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        title={t('language.label')}
        className="inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-slate-800 shadow-soft px-3 py-2 text-xs font-bold text-ink dark:text-slate-100 hover:shadow-pop transition"
      >
        <Languages size={14} className="text-violet2" />
        <span className={current === 'ru' ? 'font-extrabold' : 'font-bold'}>{SHORT[current]}</span>
      </button>

      {open && (
        <div className="absolute z-30 mt-2 min-w-[10rem] rounded-2xl bg-white dark:bg-slate-800 shadow-pop border border-slate-100 dark:border-slate-700 p-1.5 start-0">
          {LANGS.map((code) => {
            const active = current === code;
            return (
              <button
                key={code}
                type="button"
                onClick={() => change(code)}
                className={`w-full text-start rounded-xl px-3 py-2 text-sm flex items-center justify-between transition ${
                  active ? 'bg-violet2/10' : 'hover:bg-slate-50 dark:hover:bg-slate-700'
                }`}
              >
                <span className={langClass(code, active)}>{t(`language.${code}`)}</span>
                {active && <Check size={14} className="text-violet2" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
