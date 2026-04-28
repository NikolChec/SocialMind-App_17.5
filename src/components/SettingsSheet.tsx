import { useEffect, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { X, LogOut, Info, ShieldCheck, Type, Sun, Moon, Smartphone, Globe } from 'lucide-react';
import type { ChildAuthUser } from '@socialmind/shared';
import { useAuth } from '../lib/auth';
import { useTextSize, useTheme, type Theme } from '../lib/preferences';
import { LanguageSwitcher } from './LanguageSwitcher';

const APP_VERSION = '0.1.0';

export function SettingsSheet({ child, onClose }: { child: ChildAuthUser; onClose: () => void }) {
  const { t } = useTranslation();
  const { logout } = useAuth();
  const nav = useNavigate();
  const [textSize, setTextSize] = useTextSize();
  const [theme, setTheme] = useTheme();

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  function onLogout() {
    logout();
    nav('/login', { replace: true });
  }

  return (
    <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-ink/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl shadow-pop dark:shadow-none dark:border dark:border-slate-700 max-h-[85vh] overflow-y-auto pb-safe">
        <header className="sticky top-0 bg-white dark:bg-slate-900 px-5 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between rounded-t-3xl z-10">
          <h2 className="font-display text-lg dark:text-slate-100">{t('settings.title')}</h2>
          <button
            onClick={onClose}
            aria-label={t('settings.close')}
            className="size-9 rounded-full bg-slate-100 dark:bg-slate-800 grid place-items-center text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
          >
            <X size={18} />
          </button>
        </header>

        <div className="p-5 space-y-6">
          <Section title={t('settings.profile')}>
            <div className="card flex items-center gap-3">
              <div className="size-12 rounded-full bg-gradient-to-br from-violet1 to-sky2 grid place-items-center text-white font-bold shadow-pop">
                {child.display_name.slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="font-display text-base truncate dark:text-slate-100">{child.display_name}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{t('settings.grade', { n: child.grade })}</div>
              </div>
            </div>
          </Section>

          <Section title={t('settings.preferences')}>
            <div className="bg-white dark:bg-slate-800/80 dark:backdrop-blur dark:border dark:border-slate-700/50 rounded-3xl shadow-soft dark:shadow-none divide-y divide-slate-100 dark:divide-slate-700 overflow-visible">
              <Row icon={<Globe size={16} className="text-violet2" />} label={t('settings.language')}>
                <LanguageSwitcher />
              </Row>

              <PickerRow icon={<Type size={16} className="text-violet2" />} label={t('settings.text_size')}>
                <SegmentedPicker
                  value={textSize}
                  onChange={setTextSize}
                  options={[
                    { value: 'sm', label: t('settings.text_size_small'), preview: <span className="text-xs font-extrabold">A</span> },
                    { value: 'md', label: t('settings.text_size_medium'), preview: <span className="text-sm font-extrabold">A</span> },
                    { value: 'lg', label: t('settings.text_size_large'), preview: <span className="text-base font-extrabold">A</span> },
                  ]}
                />
              </PickerRow>

              <PickerRow icon={<Moon size={16} className="text-violet2" />} label={t('settings.theme')}>
                <SegmentedPicker<Theme>
                  value={theme}
                  onChange={setTheme}
                  options={[
                    { value: 'light', label: t('settings.theme_light'), preview: <Sun size={16} /> },
                    { value: 'dark', label: t('settings.theme_dark'), preview: <Moon size={16} /> },
                    { value: 'system', label: t('settings.theme_system'), preview: <Smartphone size={16} /> },
                  ]}
                />
              </PickerRow>
            </div>
          </Section>

          <Section title={t('settings.about')}>
            <div className="bg-white dark:bg-slate-800/80 dark:backdrop-blur dark:border dark:border-slate-700/50 rounded-3xl shadow-soft dark:shadow-none divide-y divide-slate-100 dark:divide-slate-700">
              <Row icon={<Info size={16} className="text-slate-500 dark:text-slate-400" />} label={t('settings.version')}>
                <span className="text-sm text-slate-600 dark:text-slate-400 font-mono">{APP_VERSION}</span>
              </Row>
              <Row icon={<ShieldCheck size={16} className="text-leaf" />} label={t('settings.privacy')}>
                <span />
              </Row>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 px-1">{t('settings.privacy_detail')}</p>
          </Section>

          <button onClick={onLogout} className="w-full btn bg-rose/10 text-rose hover:bg-rose/15 dark:bg-rose/15 dark:hover:bg-rose/25">
            <LogOut size={16} />
            {t('settings.logout')}
          </button>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 font-bold mb-2 px-1">{title}</h3>
      {children}
    </section>
  );
}

function Row({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3 min-h-[52px]">
      <span className="size-7 grid place-items-center shrink-0">{icon}</span>
      <span className="flex-1 text-sm text-ink dark:text-slate-100 font-semibold">{label}</span>
      <span className="shrink-0 flex items-center">{children}</span>
    </div>
  );
}

function PickerRow({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="px-4 py-3">
      <div className="flex items-center gap-3 mb-3">
        <span className="size-7 grid place-items-center shrink-0">{icon}</span>
        <span className="flex-1 text-sm text-ink dark:text-slate-100 font-semibold">{label}</span>
      </div>
      {children}
    </div>
  );
}

interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  preview: ReactNode;
}

function SegmentedPicker<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: SegmentedOption<T>[];
}) {
  return (
    <div className="bg-slate-100 dark:bg-slate-700/50 rounded-2xl p-1 flex gap-1">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`flex-1 rounded-xl py-2 transition flex flex-col items-center gap-0.5 ${
              active
                ? 'bg-white dark:bg-slate-900 shadow-soft text-violet2'
                : 'text-slate-500 dark:text-slate-400 hover:text-ink dark:hover:text-slate-200'
            }`}
          >
            <span className={active ? 'text-violet2' : 'text-slate-500 dark:text-slate-400'}>
              {opt.preview}
            </span>
            <span className={`text-[10px] font-bold uppercase tracking-wider ${active ? 'text-ink dark:text-slate-100' : 'text-slate-500 dark:text-slate-400'}`}>
              {opt.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
