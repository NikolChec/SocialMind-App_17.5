import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Send, X, User, Sparkles, Mic, MicOff, Volume2, HeartHandshake } from 'lucide-react';
import { PRACTICE_SCENARIO, getNoaReply, type PracticeTurn } from '../lib/practiceAi';
import { useSpeech, speak } from '../lib/speech';

export function PracticePage() {
  const nav = useNavigate();
  const { i18n } = useTranslation();
  const [conversation, setConversation] = useState<PracticeTurn[]>([
    { role: 'noa', text: PRACTICE_SCENARIO.opening },
  ]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  // Preserve whatever the user already typed when they switch to mic input.
  // Reset to '' each time they start a new mic session.
  const draftPrefixRef = useRef('');

  const { sttSupported, ttsSupported, listening, error: speechError, start, stop, clearError } = useSpeech({
    lang: i18n.language,
    onTranscript: (text) => {
      const prefix = draftPrefixRef.current;
      setDraft(prefix ? `${prefix} ${text}` : text);
    },
  });

  // Speak Noa's opening line once on first load so practice feels alive immediately.
  // Guarded by a ref so React-Strict-Mode's double mount in dev doesn't speak twice.
  const spokeOpeningRef = useRef(false);
  useEffect(() => {
    if (spokeOpeningRef.current) return;
    if (!ttsSupported) return;
    spokeOpeningRef.current = true;
    speak(PRACTICE_SCENARIO.opening, i18n.language);
  }, [i18n.language, ttsSupported]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation, busy]);

  const [showUnsupported, setShowUnsupported] = useState(false);

  function toggleMic() {
    if (!sttSupported) {
      setShowUnsupported(true);
      return;
    }
    if (listening) {
      stop();
    } else {
      draftPrefixRef.current = draft.trim();
      clearError();
      start();
    }
  }

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    if (listening) stop();

    const next: PracticeTurn[] = [...conversation, { role: 'me', text: trimmed }];
    setConversation(next);
    setDraft('');
    draftPrefixRef.current = '';
    setBusy(true);

    const buffer: string[] = [];
    let started = false;
    let streamDone = false;
    let spokenOnce = false;
    let assembledReply = '';
    let isSafety = false;

    const TICK_MS = 22;
    const drainTimer = setInterval(() => {
      if (buffer.length === 0) {
        if (streamDone) {
          clearInterval(drainTimer);
          // Reconcile the rendered noa turn with assembledReply. Defends
          // against backend bugs that could re-emit content via the delta
          // stream (which would otherwise look like Noa repeating herself).
          if (started && assembledReply.length > 0) {
            setConversation((prev) => {
              const copy = prev.slice();
              const last = copy[copy.length - 1];
              if (last && last.role === 'noa' && last.text !== assembledReply) {
                copy[copy.length - 1] = { ...last, text: assembledReply };
              }
              return copy;
            });
          }
          // Speak the full reply once the on-screen text finishes typing out.
          if (!spokenOnce && ttsSupported && assembledReply.trim().length > 0) {
            spokenOnce = true;
            speak(assembledReply, i18n.language);
          }
        }
        return;
      }
      const chunkSize = buffer.length > 200 ? 5 : buffer.length > 60 ? 2 : 1;
      const slice = buffer.splice(0, chunkSize).join('');
      if (!started) {
        started = true;
        setConversation((prev) => [...prev, { role: 'noa', text: slice, safety: isSafety }]);
      } else {
        setConversation((prev) => {
          const copy = prev.slice();
          const last = copy[copy.length - 1];
          if (last && last.role === 'noa') {
            copy[copy.length - 1] = { ...last, text: last.text + slice };
          }
          return copy;
        });
      }
    }, TICK_MS);

    try {
      const result = await getNoaReply(next, i18n.language, (delta) => {
        for (const ch of delta) buffer.push(ch);
      });
      assembledReply = result.text;
      isSafety = result.source === 'safety';

      if (result.source !== 'streamed') {
        // Canned + safety paths never call onDelta. Drop any partial chunks
        // a failed in-flight stream may have left in the buffer and replace
        // them with the canonical reply. If a noa turn was already started
        // (partial streaming before the fallback), overwrite its text
        // wholesale so the student doesn't see streamed + canned stitched
        // together as a duplicate.
        buffer.length = 0;
        if (started) {
          setConversation((prev) => {
            const copy = prev.slice();
            const last = copy[copy.length - 1];
            if (last && last.role === 'noa') {
              copy[copy.length - 1] = { role: 'noa', text: assembledReply, safety: isSafety };
            }
            return copy;
          });
        } else {
          for (const ch of assembledReply) buffer.push(ch);
        }
      }
    } catch {
      const oops = "Sorry, I didn't catch that. Want to try again?";
      assembledReply = oops;
      buffer.length = 0;
      if (started) {
        setConversation((prev) => {
          const copy = prev.slice();
          const last = copy[copy.length - 1];
          if (last && last.role === 'noa') {
            copy[copy.length - 1] = { role: 'noa', text: oops };
          }
          return copy;
        });
      } else {
        for (const ch of oops) buffer.push(ch);
      }
    } finally {
      streamDone = true;
      setBusy(false);
    }
  }

  function endPractice() {
    if (listening) stop();
    nav('/practice/feedback', { state: { conversation } });
  }

  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">
      <ScenarioHeader onEnd={endPractice} />

      <div className="flex-1 overflow-y-auto space-y-3 pb-3">
        {conversation.map((m, i) => (
          <ChatBubble key={i} turn={m} ttsLang={i18n.language} ttsSupported={ttsSupported} />
        ))}
        {busy && conversation[conversation.length - 1]?.role !== 'noa' && (
          <div className="flex justify-start">
            <div className="bg-white dark:bg-slate-800 rounded-3xl rounded-bl-md px-4 py-3 text-sm text-violet2 shadow-soft flex items-center gap-2">
              <span className="typing-dots"><span /><span /><span /></span>
              <span className="text-slate-500 dark:text-slate-400 text-xs font-semibold">
                {PRACTICE_SCENARIO.character.name} is typing…
              </span>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {(speechError || showUnsupported) && (
        <SpeechBanner
          message={
            showUnsupported
              ? 'Your browser does not currently support speech recognition. You can type your response instead.'
              : speechError === 'not-allowed'
                ? 'Microphone access was blocked. You can type your response instead.'
                : speechError === 'no-speech'
                  ? "Didn't catch anything — tap the mic and try again."
                  : 'Could not start speech recognition. You can type your response instead.'
          }
          onDismiss={() => {
            clearError();
            setShowUnsupported(false);
          }}
        />
      )}

      <form
        className="flex items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          send(draft);
        }}
      >
        <button
          type="button"
          onClick={toggleMic}
          aria-label={listening ? 'Stop listening' : 'Speak'}
          className={`size-12 shrink-0 rounded-full grid place-items-center shadow-pop active:scale-95 transition ${
            listening
              ? 'bg-rose text-white animate-pulse'
              : 'bg-white dark:bg-slate-800 text-violet2 border border-slate-200 dark:border-slate-700 hover:bg-violet2/5'
          }`}
        >
          {listening ? <MicOff size={18} /> : <Mic size={18} />}
        </button>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={listening ? 'Listening…' : 'Type your response…'}
          className="flex-1 rounded-full bg-white dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 px-4 py-3 text-sm shadow-soft focus:outline-none focus:border-violet2"
          disabled={busy}
        />
        <button
          type="submit"
          disabled={busy || !draft.trim()}
          className="size-12 shrink-0 rounded-full bg-violet2 text-white grid place-items-center shadow-pop active:scale-95 disabled:opacity-50"
          aria-label="Send"
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}

function SpeechBanner({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  return (
    <div className="mb-2 flex items-start gap-2 rounded-2xl bg-rose/10 border border-rose/30 px-3 py-2 text-xs text-rose font-semibold">
      <span className="flex-1 leading-snug">{message}</span>
      <button onClick={onDismiss} aria-label="Dismiss" className="text-rose/70 hover:text-rose">
        <X size={14} strokeWidth={3} />
      </button>
    </div>
  );
}

function ScenarioHeader({ onEnd }: { onEnd: () => void }) {
  const [expanded, setExpanded] = useState(true);
  return (
    <div className="mb-3">
      <div className="card !p-4">
        <div className="flex items-start justify-between gap-2 mb-1">
          <div className="flex items-center gap-1.5 text-xs uppercase tracking-wider font-bold text-violet2">
            <Sparkles size={12} />
            Practice
          </div>
          <button
            onClick={onEnd}
            className="inline-flex items-center gap-1 text-xs font-bold text-rose hover:bg-rose/10 rounded-full px-2.5 py-1 transition"
          >
            <X size={12} strokeWidth={3} />
            End practice
          </button>
        </div>

        <h1 className="font-display text-lg dark:text-slate-100 leading-snug">{PRACTICE_SCENARIO.title}</h1>

        {expanded ? (
          <div className="mt-2 space-y-2">
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {PRACTICE_SCENARIO.description}
            </p>
            <div className="flex items-center gap-2 rounded-2xl bg-violet2/5 dark:bg-violet2/10 px-3 py-2">
              <div className="size-7 shrink-0 rounded-full bg-violet2/15 grid place-items-center text-violet2">
                <User size={14} strokeWidth={2.4} />
              </div>
              <div className="min-w-0 text-[11px] leading-snug">
                <span className="font-bold text-ink dark:text-slate-100">{PRACTICE_SCENARIO.character.name}</span>
                <span className="text-slate-500 dark:text-slate-400"> · {PRACTICE_SCENARIO.character.grade}</span>
                <div className="text-slate-500 dark:text-slate-400">{PRACTICE_SCENARIO.character.description}</div>
              </div>
            </div>
            <button
              onClick={() => setExpanded(false)}
              className="text-[11px] font-bold text-violet2 hover:underline"
            >
              Hide details
            </button>
          </div>
        ) : (
          <button
            onClick={() => setExpanded(true)}
            className="text-[11px] font-bold text-violet2 hover:underline mt-1"
          >
            Show scenario details
          </button>
        )}
      </div>
    </div>
  );
}

function ChatBubble({ turn, ttsLang, ttsSupported }: { turn: PracticeTurn; ttsLang: string; ttsSupported: boolean }) {
  if (turn.role === 'me') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] bg-violet2 text-white rounded-3xl rounded-br-md px-4 py-2.5 text-sm shadow-soft whitespace-pre-wrap">
          {turn.text}
        </div>
      </div>
    );
  }
  if (turn.safety) {
    // Noa has broken character to deliver a supportive safety message. The
    // distinct styling cues the student that this is real-world guidance, not
    // part of the roleplay.
    return (
      <div className="flex justify-start">
        <div className="max-w-[90%] bg-rose/10 border border-rose/40 text-ink dark:text-slate-100 dark:bg-rose/20 rounded-3xl rounded-bl-md px-4 py-3 text-sm shadow-soft">
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-rose uppercase tracking-wider">
              <HeartHandshake size={13} strokeWidth={2.4} /> Support
            </div>
            {ttsSupported && turn.text.trim().length > 0 && (
              <button
                type="button"
                onClick={() => speak(turn.text, ttsLang)}
                aria-label="Play again"
                className="size-6 rounded-full grid place-items-center text-rose/70 hover:text-rose hover:bg-rose/10 transition"
              >
                <Volume2 size={13} />
              </button>
            )}
          </div>
          <p className="leading-relaxed">{turn.text}</p>
        </div>
      </div>
    );
  }
  return (
    <div className="flex justify-start">
      <div className="max-w-[85%] bg-white dark:bg-slate-800 text-ink dark:text-slate-100 rounded-3xl rounded-bl-md px-4 py-2.5 text-sm shadow-soft">
        <div className="flex items-center justify-between gap-2 mb-0.5">
          <div className="flex items-center gap-1 text-xs font-bold text-violet2">
            <User size={12} /> {PRACTICE_SCENARIO.character.name}
          </div>
          {ttsSupported && turn.text.trim().length > 0 && (
            <button
              type="button"
              onClick={() => speak(turn.text, ttsLang)}
              aria-label="Play again"
              className="size-6 rounded-full grid place-items-center text-violet2/70 hover:text-violet2 hover:bg-violet2/10 transition"
            >
              <Volume2 size={13} />
            </button>
          )}
        </div>
        {turn.text}
      </div>
    </div>
  );
}
