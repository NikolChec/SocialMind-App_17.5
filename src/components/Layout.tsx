import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Home, Sparkles, MessageCircleHeart, TrendingUp, Settings } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { SettingsSheet } from './SettingsSheet';

const tabs = [
  { to: '/', key: 'home', icon: Home },
  { to: '/practice', key: 'practice', icon: Sparkles },
  { to: '/helper', key: 'helper', icon: MessageCircleHeart },
  { to: '/progress', key: 'progress', icon: TrendingUp },
] as const;

export function Layout() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { student } = useAuth();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const active = tabs.find((tab) => (tab.to === '/' ? pathname === '/' : pathname.startsWith(tab.to))) ?? tabs[0];

  return (
    <div className="min-h-full flex flex-col max-w-md mx-auto">
      <header className="px-5 pt-safe pb-3 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs uppercase tracking-wider text-violet2 font-bold">SocialMind</div>
          <h1 className="font-display text-2xl text-ink dark:text-slate-100 leading-tight truncate">{t(`nav.${active.key}`)}</h1>
        </div>
        <button
          onClick={() => setSettingsOpen(true)}
          aria-label="Settings"
          className="relative size-12 rounded-full bg-gradient-to-br from-violet1 to-sky2 grid place-items-center text-white font-bold shadow-pop hover:shadow-lg transition group"
        >
          <span>{student?.name.slice(0, 1).toUpperCase() ?? '?'}</span>
          <span className="absolute -bottom-0.5 -end-0.5 size-5 rounded-full bg-white shadow grid place-items-center text-violet2 group-hover:bg-violet2 group-hover:text-white transition">
            <Settings size={11} strokeWidth={2.6} />
          </span>
        </button>
      </header>

      <main className="flex-1 px-5 pb-28">
        <Outlet />
      </main>

      <nav className="fixed bottom-0 left-0 right-0 mx-auto max-w-md px-4 pb-safe-nav">
        <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur rounded-3xl shadow-pop border border-slate-100 dark:border-slate-700 px-2 py-2 flex items-center justify-around">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.to === '/'}
                className={({ isActive }) =>
                  `flex-1 flex flex-col items-center gap-0.5 py-2 rounded-2xl transition ${
                    isActive ? 'bg-violet2 text-white' : 'text-slate-500 dark:text-slate-400 hover:text-ink dark:hover:text-slate-200'
                  }`
                }
              >
                <Icon size={20} strokeWidth={2.4} />
                <span className="text-[11px] font-bold">{t(`nav.${tab.key}`)}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>

      {settingsOpen && student && (
        <SettingsSheet student={student} onClose={() => setSettingsOpen(false)} />
      )}
    </div>
  );
}
