import { useState, useRef, useEffect } from 'react';
import type { FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { BookOpen, HelpCircle, ImageOff, Send, User2 } from 'lucide-react';
import { testingMvpScenarios } from '../data/testingMvpScenarios';
import { getScenarioScript } from '../data/testingMvpScenarioScripts';
import {
  getLatestTestingMvpSession,
  savePracticeResponse,
  completeTestingMvpSession,
  saveChatMessages,
  type ChatMessage,
} from '../lib/testingMvpStore';
import { useTestingMvpLang } from '../lib/testingMvpLang';

const MIN_REPLIES_TO_FINISH = 3;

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

  // Initialise chat from saved state, or start with the first scripted message.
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

  const studentReplies = chatMessages.filter((m) => m.role === 'student').length;
  const canFinish = studentReplies >= MIN_REPLIES_TO_FINISH;
  const scriptExhausted = studentReplies >= scriptMessages.length;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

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

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text || scriptExhausted) return;
    setDraft('');

    const now = new Date().toISOString();
    const newStudentReplies = studentReplies + 1;
    const updated: ChatMessage[] = [
      ...chatMessages,
      { role: 'student', text, createdAt: now },
    ];

    const nextScriptIdx = newStudentReplies;
    if (nextScriptIdx < scriptMessages.length) {
      updated.push({
        role: 'scenario',
        text: scriptMessages[nextScriptIdx],
        createdAt: new Date().toISOString(),
      });
    }

    setChatMessages(updated);
    saveChatMessages(sessionId, updated);
  }

  function handleDontKnow() {
    setUsedDontKnow(true);
    setDraft(dontKnowHint);
  }

  function handleFinish() {
    const responseText = chatMessages
      .filter((m) => m.role === 'student')
      .map((m) => m.text)
      .join('\n');
    savePracticeResponse(sessionId, responseText, usedDontKnow);
    completeTestingMvpSession(sessionId);
    nav('/testing-mvp/feedback', { replace: true });
  }

  return (
    <div className="h-screen max-w-md mx-auto flex flex-col overflow-hidden" dir={dir}>

      {/* ── Compact header ──────────────────────────────────────────────────── */}
      <div className="shrink-0 px-5 pt-safe pt-4 pb-2">
        <div className="flex items-center gap-2 mb-1">
          <BookOpen size={13} className="text-violet2 shrink-0" />
          <span className="text-xs font-bold tracking-wider text-slate-500 dark:text-slate-400">
            {scenario.mainSkill}
          </span>
        </div>
        <h1 className="font-display text-xl dark:text-slate-100 leading-tight">{scenario.title}</h1>
      </div>

      {/* ── Compact scenario image ───────────────────────────────────────────── */}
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

      {/* ── Context description ──────────────────────────────────────────────── */}
      <div className="shrink-0 px-5 pb-2">
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{scenario.description}</p>
      </div>

      <div className="shrink-0 mx-5 border-t border-slate-100 dark:border-slate-800" />

      {/* ── Chat area — scrollable ───────────────────────────────────────────── */}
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

        {scriptExhausted && (
          <div className="flex justify-center py-1">
            <span className="text-xs text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full">
              {tr.scenario.conversationEnded}
            </span>
          </div>
        )}

        <div ref={endRef} />
      </div>

      {/* ── Bottom input area ────────────────────────────────────────────────── */}
      <div className="shrink-0 border-t border-slate-100 dark:border-slate-800 px-5 pt-3 pb-6 space-y-2">
        {scriptExhausted ? (
          <button onClick={handleFinish} className="btn-primary w-full">
            {tr.scenario.finishBtn}
          </button>
        ) : (
          <>
            {canFinish && (
              <button
                type="button"
                onClick={handleFinish}
                className="w-full py-2.5 rounded-2xl border-2 border-violet2 text-violet2 font-bold text-sm transition hover:bg-violet2/5 active:scale-[0.98]"
              >
                {tr.scenario.finishBtn}
              </button>
            )}

            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                dir={dir}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={tr.scenario.inputPlaceholder}
                className="flex-1 rounded-full bg-white dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 px-4 py-3 text-sm focus:outline-none focus:border-violet2 transition"
              />
              <button
                type="submit"
                disabled={!draft.trim()}
                aria-label={tr.scenario.sendBtn}
                className="size-12 rounded-full bg-violet2 text-white grid place-items-center shadow-pop active:scale-95 disabled:opacity-40 transition shrink-0"
              >
                <Send size={18} />
              </button>
            </form>

            <button
              type="button"
              onClick={handleDontKnow}
              className="btn-ghost w-full text-sm inline-flex items-center justify-center gap-2"
            >
              <HelpCircle size={14} />
              {tr.scenario.dontKnow}
            </button>
          </>
        )}
      </div>

    </div>
  );
}
