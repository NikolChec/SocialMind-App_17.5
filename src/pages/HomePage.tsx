import { useNavigate } from 'react-router-dom';
import { Sparkles, MessageCircleHeart, TrendingUp } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { startRepeatTestingMvpSession } from '../lib/testingMvpStore';

export function HomePage() {
  const nav = useNavigate();
  const { student } = useAuth();
  if (!student) return null;

  function handleStartPractice() {
    startRepeatTestingMvpSession();
    nav('/testing-mvp/scenario');
  }

  return (
    <div className="space-y-4 pt-2" dir="rtl">

      {/* Hero — full colour gradient, white text */}
      <div className="rounded-3xl bg-gradient-to-br from-violet2 to-sky2 p-5 text-white shadow-pop">
        <div className="size-11 rounded-2xl bg-white/20 grid place-items-center mb-3">
          <Sparkles size={20} strokeWidth={2.4} />
        </div>
        <h2 className="font-display text-2xl leading-tight mb-1">שלום, {student.name}</h2>
        <p className="text-sm text-white/85 leading-relaxed">
          אפשר להתחיל תרגול קצר, לקבל עזרה או לראות את ההתקדמות שלך.
        </p>
      </div>

      {/* Main CTA card */}
      <div className="card">
        <h3 className="font-display text-base dark:text-slate-100 mb-1.5">תרגול קצר נוסף</h3>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
          רוצה לנסות עוד סיטואציה חברתית קצרה לפי מה שמתאים לך?
        </p>
        <button onClick={handleStartPractice} className="btn-primary w-full">
          להתחיל תרגול נוסף
        </button>
      </div>

      {/* Quick nav — 2 equal columns */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => nav('/helper')}
          className="card flex flex-col gap-2.5 p-4 text-start hover:shadow-pop transition active:scale-[0.98]"
        >
          <div className="size-10 rounded-2xl bg-sky2/10 dark:bg-sky2/20 grid place-items-center text-sky2">
            <MessageCircleHeart size={18} strokeWidth={2.4} />
          </div>
          <div>
            <p className="font-display text-sm dark:text-slate-100">עזרה בניסוח</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">רעיונות למשפט פתיחה</p>
          </div>
        </button>
        <button
          onClick={() => nav('/progress')}
          className="card flex flex-col gap-2.5 p-4 text-start hover:shadow-pop transition active:scale-[0.98]"
        >
          <div className="size-10 rounded-2xl bg-leaf/10 dark:bg-leaf/20 grid place-items-center text-leaf">
            <TrendingUp size={18} strokeWidth={2.4} />
          </div>
          <div>
            <p className="font-display text-sm dark:text-slate-100">ההתקדמות שלי</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">סטטיסטיקות ויעדים</p>
          </div>
        </button>
      </div>

    </div>
  );
}
