import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Send, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { api, type HelperMessage } from '../lib/api';

interface UIMsg {
  role: 'helper' | 'me';
  text: string;
}

export function HelperPage() {
  const { t, i18n } = useTranslation();
  const [messages, setMessages] = useState<UIMsg[]>([
    { role: 'helper', text: t('helper.intro') },
  ]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, busy]);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    setError(null);
    const next: UIMsg[] = [...messages, { role: 'me', text: trimmed }];
    setMessages(next);
    setDraft('');
    setBusy(true);

    const apiMessages: HelperMessage[] = next
      .filter((m, i) => !(i === 0 && m.role === 'helper'))
      .map((m) => ({
        role: m.role === 'me' ? 'user' : 'assistant',
        content: m.text,
      }));

    try {
      const { reply } = await api.helperChat(apiMessages, i18n.language);
      setMessages((prev) => [...prev, { role: 'helper', text: reply }]);
    } catch {
      setError(t('helper.unavailable'));
    } finally {
      setBusy(false);
    }
  }

  const showStarters = messages.length <= 1;

  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">
      <div className="flex-1 overflow-y-auto space-y-3 pb-3">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'me' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[85%] rounded-3xl px-4 py-2.5 text-sm shadow-soft ${
                m.role === 'me'
                  ? 'bg-violet2 text-white rounded-br-md whitespace-pre-wrap'
                  : 'bg-white dark:bg-slate-800 text-ink dark:text-slate-100 rounded-bl-md chat-md'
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
        {busy && (
          <div className="flex justify-start">
            <div className="bg-white dark:bg-slate-800 rounded-3xl rounded-bl-md px-4 py-3 text-sm text-violet2 shadow-soft flex items-center gap-2">
              <span className="typing-dots"><span /><span /><span /></span>
              <span className="text-slate-500 dark:text-slate-400 text-xs font-semibold">{t('helper.thinking')}</span>
            </div>
          </div>
        )}
        {error && (
          <div className="text-xs text-rose font-semibold rounded-xl bg-rose/10 px-3 py-2">
            {error}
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
