import { useNavigate } from 'react-router-dom';
import { Sparkles, ListChecks, Lightbulb } from 'lucide-react';
import { startRepeatTestingMvpSession } from '../lib/testingMvpStore';

const HOW_STEPS = [
  'מקבלים סיטואציה קצרה',
  'כותבים מה היית אומר/ת',
  'מקבלים משוב קצר',
];

export function PracticePage() {
  const nav = useNavigate();

  function handleStart() {
    startRepeatTestingMvpSession();
    nav('/testing-mvp/scenario');
  }

  return (
    <div className="space-y-4 pt-2" dir="rtl">

      {/* Hero — soft violet tinted (distinct from Home's full colour) */}
      <div className="rounded-3xl bg-gradient-to-br from-violet2/10 to-sky2/10 dark:from-violet2/15 dark:to-sky2/15 border border-violet2/15 dark:border-violet2/20 p-5">
        <div className="size-11 rounded-2xl bg-violet2/15 dark:bg-violet2/25 grid place-items-center mb-3">
          <Sparkles size={20} strokeWidth={2.4} className="text-violet2" />
        </div>
        <h2 className="font-display text-xl dark:text-slate-100 mb-1">מוכנים לתרגל?</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          נפתח לך סיטואציה חברתית קצרה ונעזור לך להתאמן בצעד קטן.
        </p>
      </div>

      {/* Main action card */}
      <div className="card">
        <h3 className="font-display text-base dark:text-slate-100 mb-1.5">סיטואציה חברתית קצרה</h3>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
          נתאים לך סיטואציה לתרגול לפי מה שמתאים לך, בלי שאלות נוספות.
        </p>
        <button onClick={handleStart} className="btn-primary w-full">
          התחל תרגול
        </button>
      </div>

      {/* How it works — solid purple numbered circles */}
      <div className="card">
        <div className="flex items-center gap-2 mb-3">
          <div className="size-9 rounded-xl bg-sky2/10 dark:bg-sky2/20 grid place-items-center text-sky2 shrink-0">
            <ListChecks size={16} strokeWidth={2.4} />
          </div>
          <h3 className="font-display text-base dark:text-slate-100">איך זה עובד?</h3>
        </div>
        <div className="space-y-3">
          {HOW_STEPS.map((step, idx) => (
            <div key={idx} className="flex items-center gap-3">
              <span className="size-7 shrink-0 rounded-full bg-violet2 text-white text-xs font-bold grid place-items-center shadow-sm">
                {idx + 1}
              </span>
              <span className="text-sm text-slate-600 dark:text-slate-300">{step}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Tip block — sky/mint tinted, no hard card border */}
      <div className="rounded-3xl bg-gradient-to-br from-sky2/10 to-leaf/10 dark:from-sky2/10 dark:to-leaf/10 border border-slate-200/60 dark:border-slate-700/50 p-5">
        <div className="flex items-center gap-2 mb-2">
          <div className="size-9 rounded-xl bg-leaf/10 dark:bg-leaf/20 grid place-items-center text-leaf shrink-0">
            <Lightbulb size={16} strokeWidth={2.4} />
          </div>
          <h3 className="font-display text-base dark:text-slate-100">טיפ לפני שמתחילים</h3>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          לא צריך לנסח תשובה מושלמת. מספיק לנסות משפט אחד קצר.
        </p>
      </div>

    </div>
  );
}
