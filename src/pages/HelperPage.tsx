import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Send, Sparkles, MoreVertical, RotateCcw } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { getHelperReply } from '../lib/helperAi';
import { useAuth } from '../lib/auth';

interface UIMsg {
  role: 'helper' | 'me';
  text: string;
}

const STORAGE_PREFIX = 'socialmind.student.helper.';

export function HelperPage() {
  const { t, i18n } = useTranslation();
  const { student } = useAuth();
  const storageKey = student ? `${STORAGE_PREFIX}${student.id}` : null;

  const [messages, setMessages] = useState<UIMsg[]>(() => {
    if (storageKey) {
      try {
        const raw = localStorage.getItem(storageKey);
        if (raw) {
          const parsed = JSON.parse(raw) as UIMsg[];
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch { /* ignore corrupt storage */ }
    }
    return [{ role: 'helper', text: t('helper.intro') }];
  });
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, busy]);

  useEffect(() => {
    if (!storageKey) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(messages));
    } catch { /* quota; ignore */ }
  }, [messages, storageKey]);

  useEffect(() => {
    if (!menuOpen) return;
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [menuOpen]);

  function resetChat() {
    if (!confirm(t('helper.confirm_reset'))) return;
    setMessages([{ role: 'helper', text: t('helper.intro') }]);
    setMenuOpen(false);
    if (storageKey) {
      try { localStorage.removeItem(storageKey); } catch { /* ignore */ }
    }
  }

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    const next: UIMsg[] = [...messages, { role: 'me', text: trimmed }];
    setMessages(next);
    setDraft('');
    setBusy(true);

    // Same drain-buffer typewriter as practice + helper before. Works for both
    // SSE deltas and the all-at-once canned fallback.
    const buffer: string[] = [];
    let started = false;
    let streamDone = false;
    const TICK_MS = 18;
    const drainTimer = setInterval(() => {
      if (buffer.length === 0) {
        if (streamDone) clearInterval(drainTimer);
        return;
      }
      const chunkSize = buffer.length > 200 ? 5 : buffer.length > 60 ? 2 : 1;
      const slice = buffer.splice(0, chunkSize).join('');
      if (!started) {
        started = true;
        setMessages((prev) => [...prev, { role: 'helper', text: slice }]);
      } else {
        setMessages((prev) => {
          const copy = prev.slice();
          const last = copy[copy.length - 1];
          if (last && last.role === 'helper') {
            copy[copy.length - 1] = { role: 'helper', text: last.text + slice };
          }
          return copy;
        });
      }
    }, TICK_MS);

    // Skip the first synthetic helper intro line when sending to the model —
    // it's our local copy, not part of the conversation.
    const apiMessages = next
      .filter((m, i) => !(i === 0 && m.role === 'helper'))
      .map((m) => ({
        role: m.role === 'me' ? ('user' as const) : ('assistant' as const),
        content: m.text,
      }));

    try {
      const reply = await getHelperReply(apiMessages, i18n.language, (delta) => {
        for (const ch of delta) buffer.push(ch);
      });
      if (!started && buffer.length === 0) {
        for (const ch of reply) buffer.push(ch);
      }
    } catch {
      for (const ch of "Sorry, I'm not sure how to answer that. Can you try a different question?") buffer.push(ch);
    } finally {
      streamDone = true;
      setBusy(false);
    }
  }

  const showStarters = messages.length <= 1;

  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5 text-sm font-bold text-violet2">
          <Sparkles size={14} /> {t('helper.title')}
        </div>
        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={t('helper.menu_more')}
            className="size-8 grid place-items-center rounded-full hover:bg-white/40 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
          >
            <MoreVertical size={18} />
          </button>
          {menuOpen && (
            <div className="absolute end-0 mt-1 w-56 rounded-2xl bg-white dark:bg-slate-800 shadow-pop border border-slate-200 dark:border-slate-700 overflow-hidden z-10">
              <button
                type="button"
                onClick={resetChat}
                className="w-full flex items-start gap-2 px-3 py-2.5 text-start text-sm text-slate-800 dark:text-slate-100 hover:bg-violet2/10"
              >
                <RotateCcw size={14} className="mt-0.5 flex-shrink-0 text-violet2" />
                <span>
                  <span className="block font-semibold">{t('helper.menu_reset')}</span>
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {t('helper.menu_reset_hint')}
                  </span>
                </span>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pb-3">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'me' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[85%] rounded-3xl px-4 py-2.5 text-sm shadow-soft ${
                m.role === 'me'
                  ? 'bg-violet2 text-white rounded-br-md whitespace-pre-wrap'
                  : 'bg-white dark:bg-slate-800 text-ink dark:text-slate-100 rounded-bl-md'
              }`}
            >
              {m.role === 'helper' && (
                <div className="flex items-center gap-1 text-xs font-bold text-violet2 mb-0.5">
                  <Sparkles size={12} /> {t('helper.title')}
                </div>
              )}
              {m.role === 'helper' ? (
                <ReactMarkdown
                  components={{
                    p: ({ children }) => <p className="mb-1.5 last:mb-0">{children}</p>,
                    strong: ({ children }) => <strong className="font-extrabold text-ink">{children}</strong>,
                    em: ({ children }) => <em className="italic">{children}</em>,
                    ul: ({ children }) => <ul className="list-disc ms-5 my-1 space-y-0.5">{children}</ul>,
                    ol: ({ children }) => <ol className="list-decimal ms-5 my-1 space-y-0.5">{children}</ol>,
                    li: ({ children }) => <li>{children}</li>,
                    code: ({ children }) => <code className="bg-slate-100 px-1 py-0.5 rounded text-[0.85em]">{children}</code>,
                    a: ({ children, href }) => <a href={href} target="_blank" rel="noreferrer" className="text-violet2 underline">{children}</a>,
                  }}
                >
                  {m.text}
                </ReactMarkdown>
              ) : (
                m.text
              )}
            </div>
          </div>
        ))}
        {busy && messages[messages.length - 1]?.role !== 'helper' && (
          <div className="flex justify-start">
            <div className="bg-white dark:bg-slate-800 rounded-3xl rounded-bl-md px-4 py-3 text-sm text-violet2 shadow-soft flex items-center gap-2">
              <span className="typing-dots"><span /><span /><span /></span>
              <span className="text-slate-500 dark:text-slate-400 text-xs font-semibold">{t('helper.thinking')}</span>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {showStarters && (
        <div className="flex flex-wrap gap-2 mb-3">
          {(['starter_1', 'starter_2', 'starter_3'] as const).map((k) => (
            <button
              key={k}
              onClick={() => send(t(`helper.${k}`))}
              className="text-xs font-bold px-3 py-2 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-violet2 hover:text-violet2"
            >
              {t(`helper.${k}`)}
            </button>
          ))}
        </div>
      )}

      <form
        className="flex items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          send(draft);
        }}
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={t('helper.placeholder')}
          className="flex-1 rounded-full bg-white dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 px-4 py-3 text-sm shadow-soft focus:outline-none focus:border-violet2"
          disabled={busy}
        />
        <button
          type="submit"
          disabled={busy || !draft.trim()}
          className="size-12 rounded-full bg-violet2 text-white grid place-items-center shadow-pop active:scale-95 disabled:opacity-50"
          aria-label={t('common.send')}
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}
