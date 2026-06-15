import { useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { useTestingMvpLang } from '../lib/testingMvpLang';
import { TestingMvpLangSwitcher } from '../components/TestingMvpLangSwitcher';

export function TestingMvpIntro() {
  const nav = useNavigate();
  const { tr, dir } = useTestingMvpLang();

  return (
    <div
      className="min-h-full max-w-md mx-auto px-5 pt-safe pb-10 flex flex-col justify-center"
      dir={dir}
    >
      {/* Language switcher — top of screen */}
      <div className="mb-6">
        <TestingMvpLangSwitcher />
      </div>

      <div className="text-center mb-6">
        <div className="mx-auto size-16 rounded-3xl bg-gradient-to-br from-violet2 to-sky2 grid place-items-center text-white shadow-pop mb-4">
          <Sparkles size={28} strokeWidth={2.4} />
        </div>
        <h1 className="font-display text-2xl dark:text-slate-100">{tr.intro.title}</h1>
      </div>

      <div className="card mb-6">
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{tr.intro.body1}</p>
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed mt-2">{tr.intro.body2}</p>
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed mt-2">{tr.intro.body3}</p>
      </div>

      <button
        onClick={() => nav('/testing-mvp/onboarding', { replace: true })}
        className="btn-primary w-full"
      >
        {tr.intro.startBtn}
      </button>
    </div>
  );
}
