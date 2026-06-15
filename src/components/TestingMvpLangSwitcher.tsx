import { useTestingMvpLang, type MvpLang } from '../lib/testingMvpLang';

const LABELS: Record<MvpLang, string> = { he: 'עב', en: 'EN' };

export function TestingMvpLangSwitcher() {
  const { lang, setLang } = useTestingMvpLang();
  return (
    <div className="flex justify-end">
      <div className="flex rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-0.5 gap-0.5 shadow-soft">
        {(['he', 'en'] as MvpLang[]).map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => setLang(l)}
            className={`px-3 py-1 rounded-full text-xs font-bold transition ${
              lang === l
                ? 'bg-violet2 text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            {LABELS[l]}
          </button>
        ))}
      </div>
    </div>
  );
}
