import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Sparkles } from 'lucide-react';
import { useAuth } from '../lib/auth';
import type { Difficulty } from '../lib/studentStore';

type QuestionId = 'difficult' | 'feelings' | 'improve' | 'difficulty' | 'goal' | 'confidence';

interface Option {
  value: string;
  label: string;
}

type Question =
  | { id: QuestionId; type: 'multi'; title: string; help: string; options: Option[] }
  | { id: QuestionId; type: 'single'; title: string; help: string; options: Option[] }
  | { id: QuestionId; type: 'scale'; title: string; help: string };

const QUESTIONS: Question[] = [
  {
    id: 'difficult',
    type: 'multi',
    title: 'Which social situations are most difficult for you?',
    help: 'Pick all that apply.',
    options: [
      { value: 'joining_group', label: 'Joining a group' },
      { value: 'starting_conversation', label: 'Starting a conversation' },
      { value: 'expressing_opinion', label: 'Expressing an opinion' },
      { value: 'asking_for_help', label: 'Asking for help' },
      { value: 'handling_conflict', label: 'Handling conflict' },
      { value: 'speaking_in_class', label: 'Speaking in front of the class' },
    ],
  },
  {
    id: 'feelings',
    type: 'multi',
    title: 'What do you usually feel in these situations?',
    help: 'Pick all that apply.',
    options: [
      { value: 'stress', label: 'Stress' },
      { value: 'fear_of_rejection', label: 'Fear of rejection' },
      { value: 'confusion', label: 'Confusion' },
      { value: 'silence', label: 'I go silent' },
      { value: 'low_confidence', label: 'Low confidence' },
      { value: 'avoidance', label: 'I want to avoid the situation' },
    ],
  },
  {
    id: 'improve',
    type: 'multi',
    title: 'What would you like to improve?',
    help: 'Pick all that apply.',
    options: [
      { value: 'self_confidence', label: 'Self-confidence' },
      { value: 'communication', label: 'Communication' },
      { value: 'teamwork', label: 'Teamwork' },
      { value: 'expressing_opinions', label: 'Expressing opinions' },
      { value: 'conflict_resolution', label: 'Conflict resolution' },
      { value: 'joining_a_group', label: 'Joining a group' },
    ],
  },
  {
    id: 'difficulty',
    type: 'single',
    title: 'What difficulty level would you like to start with?',
    help: 'You can change this later.',
    options: [
      { value: 'easy', label: 'Easy' },
      { value: 'medium', label: 'Medium' },
      { value: 'hard', label: 'Challenging' },
    ],
  },
  {
    id: 'goal',
    type: 'single',
    title: 'What is your personal goal for this week?',
    help: 'Pick one small thing to work on.',
    options: [
      { value: 'talk_new_person', label: 'Talk to someone new' },
      { value: 'ask_in_class', label: 'Ask a question in class' },
      { value: 'join_conversation', label: 'Join a conversation' },
      { value: 'express_opinion', label: 'Express an opinion' },
      { value: 'ask_for_help', label: 'Ask for help' },
    ],
  },
  {
    id: 'confidence',
    type: 'scale',
    title: 'How confident do you feel in social situations?',
    help: '1 = not at all, 5 = very confident.',
  },
];

type Answers = {
  difficult: string[];
  feelings: string[];
  improve: string[];
  difficulty: string;
  goal: string;
  confidence: number;
};

const EMPTY: Answers = {
  difficult: [],
  feelings: [],
  improve: [],
  difficulty: '',
  goal: '',
  confidence: 0,
};

function labelFor(qId: QuestionId, value: string): string {
  const q = QUESTIONS.find((x) => x.id === qId);
  if (!q || q.type === 'scale') return value;
  return q.options.find((o) => o.value === value)?.label ?? value;
}

export function OnboardingQuestionnairePage() {
  const nav = useNavigate();
  const { updateProfile } = useAuth();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>(EMPTY);

  const q = QUESTIONS[step];
  const total = QUESTIONS.length;
  const progress = ((step + 1) / total) * 100;

  function canContinue(): boolean {
    if (q.type === 'multi') return (answers[q.id as 'difficult' | 'feelings' | 'improve']).length > 0;
    if (q.type === 'single') return Boolean(answers[q.id as 'difficulty' | 'goal']);
    return answers.confidence >= 1;
  }

  function toggleMulti(qid: 'difficult' | 'feelings' | 'improve', value: string) {
    setAnswers((a) => {
      const set = new Set(a[qid]);
      if (set.has(value)) set.delete(value); else set.add(value);
      return { ...a, [qid]: Array.from(set) };
    });
  }

  function onContinue() {
    if (step < total - 1) {
      setStep(step + 1);
      return;
    }
    // Final step: project answers into the profile and move on.
    const mainChallengeLabel = answers.difficult[0] ? labelFor('difficult', answers.difficult[0]) : '';
    const focusAreasLabels = answers.improve.map((v) => labelFor('improve', v));
    const feelingsLabels = answers.feelings.map((v) => labelFor('feelings', v));
    const goalLabel = answers.goal ? labelFor('goal', answers.goal) : '';

    updateProfile({
      questionnaireCompleted: true,
      mainChallenge: mainChallengeLabel,
      focusAreas: focusAreasLabels,
      currentFeelings: feelingsLabels,
      preferredDifficulty: (answers.difficulty || 'easy') as Difficulty,
      weeklyGoal: goalLabel,
      confidenceLevel: answers.confidence,
    });
    nav('/profile-summary', { replace: true });
  }

  function onBack() {
    if (step === 0) return;
    setStep(step - 1);
  }

  return (
    <div className="min-h-full max-w-md mx-auto px-5 pt-safe pb-10 flex flex-col">
      <header className="pt-2 pb-4">
        <div className="flex items-center justify-between mb-3">
          <button
            onClick={onBack}
            disabled={step === 0}
            className="size-10 rounded-full grid place-items-center text-slate-500 dark:text-slate-400 disabled:opacity-30 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Back"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
            Question {step + 1} of {total}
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
        <div className="card">
          <div className="flex items-start gap-3 mb-3">
            <div className="size-10 shrink-0 rounded-2xl bg-gradient-to-br from-violet2 to-sky2 grid place-items-center text-white">
              <Sparkles size={18} strokeWidth={2.4} />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg dark:text-slate-100 leading-snug">{q.title}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{q.help}</p>
            </div>
          </div>

          {q.type === 'multi' && (
            <MultiOptions
              options={q.options}
              selected={answers[q.id as 'difficult' | 'feelings' | 'improve']}
              onToggle={(v) => toggleMulti(q.id as 'difficult' | 'feelings' | 'improve', v)}
            />
          )}

          {q.type === 'single' && (
            <SingleOptions
              options={q.options}
              selected={answers[q.id as 'difficulty' | 'goal']}
              onSelect={(v) =>
                setAnswers((a) => ({ ...a, [q.id as 'difficulty' | 'goal']: v }))
              }
            />
          )}

          {q.type === 'scale' && (
            <ScalePicker
              value={answers.confidence}
              onSelect={(v) => setAnswers((a) => ({ ...a, confidence: v }))}
            />
          )}
        </div>
      </main>

      <div className="pt-2">
        <button
          onClick={onContinue}
          disabled={!canContinue()}
          className="btn-primary w-full disabled:opacity-50"
        >
          {step < total - 1 ? 'Next' : 'Build my profile'}
        </button>
      </div>
    </div>
  );
}

function MultiOptions({
  options,
  selected,
  onToggle,
}: {
  options: Option[];
  selected: string[];
  onToggle: (v: string) => void;
}) {
  const set = new Set(selected);
  return (
    <div className="space-y-2">
      {options.map((opt) => {
        const isSelected = set.has(opt.value);
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onToggle(opt.value)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl border-2 text-start transition ${
              isSelected
                ? 'border-violet2 bg-violet2/5 dark:bg-violet2/10'
                : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
            }`}
          >
            <span
              className={`size-6 shrink-0 rounded-full border-2 grid place-items-center transition ${
                isSelected ? 'border-violet2 bg-violet2 text-white' : 'border-slate-300 dark:border-slate-600'
              }`}
            >
              {isSelected && <Check size={14} strokeWidth={3} />}
            </span>
            <span className="text-sm font-semibold text-ink dark:text-slate-100">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function SingleOptions({
  options,
  selected,
  onSelect,
}: {
  options: Option[];
  selected: string;
  onSelect: (v: string) => void;
}) {
  return (
    <div className="space-y-2">
      {options.map((opt) => {
        const isSelected = selected === opt.value;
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
            <span
              className={`size-6 shrink-0 rounded-full border-2 grid place-items-center transition ${
                isSelected ? 'border-violet2' : 'border-slate-300 dark:border-slate-600'
              }`}
            >
              {isSelected && <span className="size-3 rounded-full bg-violet2" />}
            </span>
            <span className="text-sm font-semibold text-ink dark:text-slate-100">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function ScalePicker({ value, onSelect }: { value: number; onSelect: (v: number) => void }) {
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
        <span>Not at all</span>
        <span>Very confident</span>
      </div>
    </div>
  );
}
