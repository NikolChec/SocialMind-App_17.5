import { useState, useRef, useEffect } from 'react';
import type { FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { BookOpen, HelpCircle, ImageOff, Send, User2, X } from 'lucide-react';
import { testingMvpScenarios } from '../data/testingMvpScenarios';
import { getScenarioScript } from '../data/testingMvpScenarioScripts';
import {
  getLatestTestingMvpSession,
  completeTestingMvpScenarioSession,
  saveChatMessages,
  syncTestingMvpScenarioProgress,
  type ChatMessage,
} from '../lib/testingMvpStore';
import { useTestingMvpLang } from '../lib/testingMvpLang';

const GENERIC_FALLBACK_REPLY = 'כן, אפשר להמשיך. מה רצית להגיד?';

const SCENARIO_GOALS: Record<string, string> = {
  start_conversation_hallway:
    'לנסות להתחיל שיחה קצרה ונעימה עם תלמיד/ה ליד הכיתה.',
  continue_conversation_short_answer:
    'לנסות להמשיך שיחה אחרי שקיבלת תשובה קצרה.',
  join_group_classroom:
    'לנסות להצטרף לשיחה של קבוצה בצורה טבעית ומכבדת.',
};

function getScriptFallbackReply(scriptMessages: string[], studentReplyCount: number): string {
  if (scriptMessages.length === 0) return GENERIC_FALLBACK_REPLY;
  return scriptMessages[Math.min(studentReplyCount, scriptMessages.length - 1)];
}

function toScenarioHistory(messages: ChatMessage[]) {
  return messages.slice(-8).map((msg) => ({
    role: msg.role === 'student' ? 'student' as const : 'ai' as const,
    content: msg.text,
  }));
}

function getStudentResponseText(messages: ChatMessage[]) {
  return messages
    .filter((m) => m.role === 'student')
    .map((m) => m.text)
    .join('\n');
}

function getScenarioGoal(scenarioId: string) {
  return SCENARIO_GOALS[scenarioId] ?? 'לנסות להגיב בצורה קצרה ונעימה שמתאימה לסיטואציה.';
}

export function TestingMvpScenario() {
  const nav = useNavigate();
  const { lang, tr, dir } = useTestingMvpLang();
  const endRef = useRef<HTMLDivElement>(null);

  const session = getLatestTestingMvpSession();
  const scenario =
    testingMvpScenarios.find((s) => s.id === session?.assignedScenarioId) ??
    testingMvpScenarios[0];
  const scriptMessages = getScenarioScript(lang, scenario.id);
  const sessionId = session?.sessionId ?? '';

  const dontKnowHint =
    tr.scenario.dontKnowSuggestions[scenario.id] ?? scenario.dontKnowSuggestion;

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    if (session?.chatMessages && session.chatMessages.length > 0) {
      return session.chatMessages;
    }
    if (scriptMessages.length === 0) return [];
    return [{ role: 'scenario' as const, text: scriptMessages[0], createdAt: new Date().toISOString() }];
  });

  const [draft, setDraft] = useState('');
  const [usedDontKnow, setUsedDontKnow] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);
  const [introOpen, setIntroOpen] = useState(true);

  const studentReplies = chatMessages.filter((m) => m.role === 'student').length;
  const canFinish = studentReplies >= 1;
  const practiceBlocked = isAiLoading || introOpen;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isAiLoading]);

  if (!session) {
    console.warn('[TestingMvp] TestingMvpScenario: no session found, redirecting to home');
    return <Navigate to="/testing-mvp/home" replace />;
  }

  console.log('[TestingMvp] TestingMvpScenario loaded', {
    sessionId,
    assignedScenarioId: session.assignedScenarioId,
    status: session.status,
    chatMessages: chatMessages.length,
    studentReplies,
  });

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text || practiceBlocked) return;
    setDraft('');

    const now = new Date().toISOString();
    const newStudentReplies = studentReplies + 1;
    const updated: ChatMessage[] = [
      ...chatMessages,
      { role: 'student', text, createdAt: now },
    ];

    setChatMessages(updated);
    saveChatMessages(sessionId, updated);
    setIsAiLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'scenario',
          scenarioId: scenario.id,
          message: text,
          language: lang === 'en' ? 'en' : 'he',
          conversationHistory: toScenarioHistory(chatMessages),
        }),
      });

      if (!response.ok) throw new Error(`scenario_ai_failed:${response.status}`);

      const data = (await response.json()) as { reply?: unknown };
      const reply =
        typeof data.reply === 'string' && data.reply.trim()
          ? data.reply.trim()
          : getScriptFallbackReply(scriptMessages, newStudentReplies);
      const withAiReply: ChatMessage[] = [
        ...updated,
        { role: 'scenario', text: reply, createdAt: new Date().toISOString() },
      ];

      setChatMessages(withAiReply);
      saveChatMessages(sessionId, withAiReply);
    } catch (error) {
      console.warn('[TestingMvp] scenario AI fallback used', {
        scenarioId: scenario.id,
        reason: error instanceof Error ? error.message : 'unknown',
      });

      const withFallbackReply: ChatMessage[] = [
        ...updated,
        {
          role: 'scenario',
          text: getScriptFallbackReply(scriptMessages, newStudentReplies),
          createdAt: new Date().toISOString(),
        },
      ];

      setChatMessages(withFallbackReply);
      saveChatMessages(sessionId, withFallbackReply);
    } finally {
      setIsAiLoading(false);
    }
  }

  function handleDontKnow() {
    if (introOpen) return;
    setUsedDontKnow(true);
    setDraft(dontKnowHint);
  }

  function handleFinish() {
    const responseText = getStudentResponseText(chatMessages);
    completeTestingMvpScenarioSession(sessionId, responseText, usedDontKnow, chatMessages);
    nav('/testing-mvp/feedback', { replace: true });
  }

  function handleExitToFeedback() {
    if (studentReplies > 0) {
      handleFinish();
      return;
    }

    syncTestingMvpScenarioProgress(sessionId, chatMessages);
    nav('/', { replace: true });
  }

  return (
    <div className="h-screen max-w-md mx-auto flex flex-col overflow-hidden" dir={dir}>
      <div className="shrink-0 px-5 pt-safe pt-4 pb-2">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <BookOpen size={13} className="text-violet2 shrink-0" />
              <span className="text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400">
                {scenario.mainSkill}
              </span>
            </div>
            <h1 className="font-display text-xl dark:text-slate-100 leading-tight">{scenario.title}</h1>
          </div>
          <button
            type="button"
            onClick={() => setExitOpen(true)}
            aria-label="יציאה מהתרגול"
            className="shrink-0 inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-bold text-slate-600 dark:text-slate-200 shadow-soft active:scale-95 transition"
          >
            <X size={14} strokeWidth={2.4} />
            <span>יציאה</span>
          </button>
        </div>
      </div>

      <div className="shrink-0 px-5 pb-2">
        <div className="rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 h-24 flex items-center justify-center">
          {!imgError ? (
            <img
              src={scenario.imageSrc}
              alt={scenario.imageAlt}
              className="w-full h-full object-cover"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="flex flex-col items-center gap-1.5 text-slate-400 dark:text-slate-600 text-center px-4">
              <ImageOff size={20} strokeWidth={1.5} />
              <span className="text-xs leading-snug">{scenario.imageAlt}</span>
            </div>
          )}
        </div>
      </div>

      <div className="shrink-0 px-5 pb-2">
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{scenario.description}</p>
      </div>

      <div className="shrink-0 mx-5 border-t border-slate-100 dark:border-slate-800" />

      <div className="flex-1 overflow-y-auto px-5 py-3 space-y-2.5" dir="ltr">
        {chatMessages.map((msg, i) => (
          <div
            key={i}
            className={`flex items-end gap-2 ${msg.role === 'student' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.role === 'scenario' && (
              <div className="size-7 rounded-full bg-sky2/15 dark:bg-sky2/20 grid place-items-center text-sky2 shrink-0">
                <User2 size={14} strokeWidth={2} />
              </div>
            )}
            <div
              dir={dir}
              className={`max-w-[80%] rounded-3xl px-4 py-2.5 text-sm leading-relaxed ${
                msg.role === 'student'
                  ? 'bg-violet2 text-white rounded-br-md shadow-pop'
                  : 'bg-sky2/10 dark:bg-sky2/15 text-slate-700 dark:text-slate-200 border border-sky2/20 dark:border-sky2/15 rounded-bl-md shadow-soft'
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}

        {isAiLoading && (
          <div className="flex items-end gap-2 justify-start">
            <div className="size-7 rounded-full bg-sky2/15 dark:bg-sky2/20 grid place-items-center text-sky2 shrink-0">
              <User2 size={14} strokeWidth={2} />
            </div>
            <div
              dir={dir}
              className="max-w-[80%] rounded-3xl rounded-bl-md px-4 py-2.5 text-sm leading-relaxed bg-sky2/10 dark:bg-sky2/15 text-slate-700 dark:text-slate-200 border border-sky2/20 dark:border-sky2/15 shadow-soft"
            >
              רגע...
            </div>
          </div>
        )}

        <div ref={endRef} />
      </div>

      <div className="shrink-0 border-t border-slate-100 dark:border-slate-800 px-5 pt-3 pb-safe-nav space-y-2 bg-white/95 dark:bg-slate-950/95">
        {canFinish && (
          <button
            type="button"
            onClick={handleFinish}
            disabled={isAiLoading}
            className="w-full py-3 rounded-2xl bg-violet2 text-white font-bold text-sm shadow-pop transition active:scale-[0.98] disabled:opacity-40"
          >
            סיום תרגול
          </button>
        )}

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            dir={dir}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            disabled={practiceBlocked}
            placeholder={tr.scenario.inputPlaceholder}
            className="flex-1 rounded-full bg-white dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 px-4 py-3 text-sm focus:outline-none focus:border-violet2 transition disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={!draft.trim() || practiceBlocked}
            aria-label={tr.scenario.sendBtn}
            className="size-12 rounded-full bg-violet2 text-white grid place-items-center shadow-pop active:scale-95 disabled:opacity-40 transition shrink-0"
          >
            <Send size={18} />
          </button>
        </form>

        <button
          type="button"
          onClick={handleDontKnow}
          disabled={practiceBlocked}
          className="btn-ghost w-full text-sm inline-flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <HelpCircle size={14} />
          {tr.scenario.dontKnow}
        </button>
      </div>

      {introOpen && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/45 px-4 pt-safe pb-safe-nav"
          dir="rtl"
          role="dialog"
          aria-modal="true"
          aria-labelledby="scenario-intro-title"
        >
          <div className="w-full max-w-sm max-h-[88vh] overflow-y-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-700 shadow-pop p-5">
            <div className="mb-4">
              <div className="mx-auto mb-3 size-12 rounded-2xl bg-gradient-to-br from-violet2 to-sky2 grid place-items-center text-white">
                <BookOpen size={20} strokeWidth={2.4} />
              </div>
              <h2
                id="scenario-intro-title"
                className="font-display text-2xl text-center text-ink dark:text-slate-100"
              >
                לפני שמתחילים
              </h2>
            </div>

            <div className="space-y-4">
              <section className="rounded-2xl bg-sky2/10 dark:bg-sky2/15 border border-sky2/15 px-4 py-3">
                <h3 className="text-sm font-bold text-sky2 mb-1">הסיטואציה שלך:</h3>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {scenario.description}
                </p>
              </section>

              <section className="rounded-2xl bg-violet2/10 dark:bg-violet2/15 border border-violet2/15 px-4 py-3">
                <h3 className="text-sm font-bold text-violet2 mb-1">המטרה שלך:</h3>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {getScenarioGoal(scenario.id)}
                </p>
              </section>

              <section className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 px-4 py-3">
                <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-2">
                  מה לעשות?
                </h3>
                <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed list-disc list-inside">
                  <li>כתוב/כתבי תגובה קצרה שמתאימה לסיטואציה.</li>
                  <li>אפשר לענות במילים שלך, אין תשובה אחת נכונה.</li>
                  <li>אם נתקעים, אפשר ללחוץ על "לא יודע/ת מה לכתוב".</li>
                </ul>
              </section>
            </div>

            <button
              type="button"
              onClick={() => setIntroOpen(false)}
              className="mt-5 w-full py-3 rounded-2xl bg-violet2 text-white font-bold text-sm shadow-pop transition active:scale-[0.98]"
            >
              התחלתי
            </button>
          </div>
        </div>
      )}

      {exitOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/45 px-4 pb-4 pt-safe sm:items-center"
          dir="rtl"
        >
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-700 shadow-pop p-5">
            <h2 className="font-display text-xl text-ink dark:text-slate-100 mb-2">
              לצאת מהתרגול?
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
              אפשר להמשיך לתרגל או לסיים ולעבור למשוב.
            </p>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setExitOpen(false)}
                className="w-full py-3 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-sm transition active:scale-[0.98]"
              >
                להמשיך לתרגל
              </button>
              <button
                type="button"
                onClick={handleExitToFeedback}
                className="w-full py-3 rounded-2xl bg-violet2 text-white font-bold text-sm shadow-pop transition active:scale-[0.98]"
              >
                סיים ועבור למשוב
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
