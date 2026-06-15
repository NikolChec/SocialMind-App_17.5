import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowLeft, Sparkles } from 'lucide-react';
import {
  testingMvpOnboardingQuestions,
  type SingleChoiceQuestion,
  type ScaleQuestion,
} from '../data/testingMvpOnboarding';
import { matchTestingScenario } from '../lib/testingMvpMatching';
import {
  createTestingMvpSession,
  saveTestingOnboardingAnswers,
  saveAssignedScenario,
} from '../lib/testingMvpStore';
import { useTestingMvpLang } from '../lib/testingMvpLang';
import { TestingMvpLangSwitcher } from '../components/TestingMvpLangSwitcher';

type Answers = Record<string, string | number>;

export function TestingMvpOnboarding() {
  const nav = useNavigate();
  const { lang, tr, dir } = useTestingMvpLang();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});

  const questions = testingMvpOnboardingQuestions;
  const q = questions[step];
  const total = questions.length;
  const progress = ((step + 1) / total) * 100;

  const qTr = tr.onboarding.questions[q.id as keyof typeof tr.onboarding.questions];
  const qText = qTr?.text ?? q.text;
  const counterText = lang === 'he'
    ? `שאלה ${step + 1} מתוך ${total}`
    : `Question ${step + 1} of ${total}`;

  function canContinue(): boolean {
    const val = answers[q.id];
    if (q.type === 'scale') return typeof val === 'number' && (val as number) >= 1;
    return typeof val === 'string' && (val as string).length > 0;
  }

  function onContinue() {
    if (step < total - 1) {
      setStep(step + 1);
      return;
    }
    const session = createTestingMvpSession();
    saveTestingOnboardingAnswers(session.sessionId, answers);
    const scenarioId = matchTestingScenario(answers);
    saveAssignedScenario(session.sessionId, scenarioId);
    nav('/testing-mvp/scenario', { replace: true });
  }

  function onBack() {
    if (step > 0) setStep(step - 1);
  }

  // Back arrow: ArrowRight in RTL (pointing left visually), ArrowLeft in LTR
  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;

  return (
    <div className="min-h-full max-w-md mx-auto px-5 pt-safe pb-10 flex flex-col" dir={dir}>
      <header className="pt-2 pb-4">
        {/* Language switcher on first step */}
        {step === 0 && (
          <div className="mb-3">
            <TestingMvpLangSwitcher />
          </div>
        )}

        <div className="flex items-center justify-between mb-3">
          <button
            onClick={onBack}
            disabled={step === 0}
            className="size-10 rounded-full grid place-items-center text-slate-500 dark:text-slate-400 disabled:opacity-30 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label={tr.onboarding.back}
          >
            <BackIcon size={18} />
          </button>
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
            {counterText}
          </div>
          <div className="size-10" />
        </div>
        <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-violet2 to-sky2 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </header>

      <main className="flex-1 flex flex-col gap-4 pb-4">
        {step === 0 && (
          <div className="rounded-2xl bg-violet2/10 dark:bg-violet2/15 px-4 py-3">
            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {tr.onboarding.hint}
            </p>
          </div>
        )}
        <div className="card">
          <div className="flex items-start gap-3 mb-4">
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-lg dark:text-slate-100 leading-snug">{qText}</h2>
            </div>
            <div className="size-10 shrink-0 rounded-2xl bg-gradient-to-br from-violet2 to-sky2 grid place-items-center text-white">
              <Sparkles size={18} strokeWidth={2.4} />
            </div>
          </div>

          {q.type === 'scale' && (
            <ScalePicker
              q={q}
              qTr={qTr as { scaleLabels?: Record<number, string> } | undefined}
              value={typeof answers[q.id] === 'number' ? (answers[q.id] as number) : 0}
              onSelect={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))}
            />
          )}

          {q.type === 'single_choice' && (
            <SingleOptions
              q={q}
              qTr={qTr as { options?: Record<string, string> } | undefined}
              selected={typeof answers[q.id] === 'string' ? (answers[q.id] as string) : ''}
              onSelect={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))}
            />
          )}
        </div>
      </main>

      <div className="pt-2">
        <button
          onClick={onContinue}
          disabled={!canContinue()}
          className="btn-primary w-full disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {step < total - 1 ? tr.onboarding.continueBtn : tr.onboarding.finalBtn}
        </button>
      </div>
    </div>
  );
}

function ScalePicker({
  q,
  qTr,
  value,
  onSelect,
}: {
  q: ScaleQuestion;
  qTr: { scaleLabels?: Record<number, string> } | undefined;
  value: number;
  onSelect: (v: number) => void;
}) {
  const labels = qTr?.scaleLabels ?? q.scaleLabels;
  return (
    <div>
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((n) => {
          const isSelected = value === n;
          return (
            <button
              key={n}
              type="button"
              onClick={() => onSelect(n)}
              className={`flex-1 aspect-square rounded-2xl border-2 grid place-items-center font-display text-xl transition ${
                isSelected
                  ? 'border-violet2 bg-violet2 text-white'
                  : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
              }`}
            >
              {n}
            </button>
          );
        })}
      </div>
      <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 mt-2 px-1">
        <span>{labels[1]}</span>
        <span>{labels[5]}</span>
      </div>
      {value > 0 && (
        <div className="mt-3 text-center text-sm font-semibold text-violet2">
          {labels[value]}
        </div>
      )}
    </div>
  );
}

function SingleOptions({
  q,
  qTr,
  selected,
  onSelect,
}: {
  q: SingleChoiceQuestion;
  qTr: { options?: Record<string, string> } | undefined;
  selected: string;
  onSelect: (v: string) => void;
}) {
  return (
    <div className="space-y-2">
      {q.options.map((opt) => {
        const isSelected = selected === opt.value;
        const label = qTr?.options?.[opt.value] ?? opt.label;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onSelect(opt.value)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl border-2 text-start transition ${
              isSelected
                ? 'border-violet2 bg-violet2/5 dark:bg-violet2/10'
                : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
            }`}
          >
            <span className="text-sm font-semibold text-ink dark:text-slate-100 flex-1">
              {label}
            </span>
            <span
              className={`size-6 shrink-0 rounded-full border-2 grid place-items-center transition ${
                isSelected ? 'border-violet2' : 'border-slate-300 dark:border-slate-600'
              }`}
            >
              {isSelected && <span className="size-3 rounded-full bg-violet2" />}
            </span>
          </button>
        );
      })}
    </div>
  );
}
