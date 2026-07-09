import { useState, useRef, useEffect } from 'react';
import type { FormEvent } from 'react';
import { Send, Sparkles } from 'lucide-react';

type ChatMessage = {
  id: string;
  role: 'assistant' | 'user';
  text: string;
};

const INITIAL_MSG =
  'היי, אני כאן כדי לעזור לך למצוא משפט פתיחה קצר. אפשר לבחור רעיון או לכתוב לי מה הסיטואציה.';

const CHIPS = [
  'אפשר להצטרף?',
  'על מה אתם מדברים?',
  'אפשר לשאול משהו?',
  'מתאים שאשב לידכם?',
  'אפשר לשבת כאן?',
];

const ERROR_REPLY = 'משהו לא עבד כרגע. אפשר לנסות שוב עוד רגע.';

function genId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function HelperPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: genId(), role: 'assistant', text: INITIAL_MSG },
  ]);
  const [draft, setDraft] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function sendMessage(userText: string) {
    const trimmed = userText.trim();
    if (!trimmed || isLoading) return;

    setIsLoading(true);
    setMessages((prev) => [...prev, { id: genId(), role: 'user', text: trimmed }]);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed, language: 'he' }),
      });

      if (!response.ok) throw new Error(`Chat request failed: ${response.status}`);

      const data = (await response.json()) as { reply?: unknown };
      const reply = typeof data.reply === 'string' && data.reply.trim() ? data.reply.trim() : ERROR_REPLY;

      setMessages((prev) => [...prev, { id: genId(), role: 'assistant', text: reply }]);
    } catch {
      setMessages((prev) => [...prev, { id: genId(), role: 'assistant', text: ERROR_REPLY }]);
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    setDraft('');
    void sendMessage(trimmed);
  }

  return (
    <div dir="rtl" className="flex flex-col h-[calc(100vh-180px)] pt-2">

      {/* Subtitle */}
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-3 leading-relaxed shrink-0">
        אפשר לקבל רעיון קצר למה להגיד לפני סיטואציה חברתית.
      </p>

      {/* Chat — dir="ltr" keeps user bubble on right, assistant on left */}
      <div dir="ltr" className="flex-1 min-h-0 overflow-y-auto space-y-3 pb-2">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-end gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.role === 'assistant' && (
              <div className="size-8 rounded-full bg-sky2/15 dark:bg-sky2/20 grid place-items-center text-sky2 shrink-0">
                <Sparkles size={14} strokeWidth={2.4} />
              </div>
            )}
            <div
              dir="rtl"
              className={`max-w-[82%] rounded-3xl px-4 py-2.5 text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-violet2 text-white rounded-br-md shadow-pop'
                  : 'bg-sky2/10 dark:bg-sky2/15 text-slate-700 dark:text-slate-200 shadow-soft border border-sky2/20 dark:border-sky2/15 rounded-bl-md'
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex items-end gap-2 justify-start">
            <div className="size-8 rounded-full bg-sky2/15 dark:bg-sky2/20 grid place-items-center text-sky2 shrink-0">
              <Sparkles size={14} strokeWidth={2.4} />
            </div>
            <div
              dir="rtl"
              className="max-w-[82%] rounded-3xl rounded-bl-md px-4 py-2.5 text-sm leading-relaxed bg-sky2/10 dark:bg-sky2/15 text-slate-700 dark:text-slate-200 shadow-soft border border-sky2/20 dark:border-sky2/15"
            >
              חושב/ת על משפט קצר...
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Suggestion chips — always visible */}
      <div className="flex flex-wrap gap-2 py-3 shrink-0 border-t border-slate-100 dark:border-slate-800">
        {CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => void sendMessage(chip)}
            disabled={isLoading}
            className="text-xs font-bold px-3 py-2 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-violet2 hover:text-violet2 shadow-soft transition active:scale-95 disabled:opacity-50"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Tip card */}
      <div className="rounded-2xl bg-leaf/10 dark:bg-leaf/15 border border-leaf/20 dark:border-leaf/15 px-4 py-2.5 mb-2 shrink-0">
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          <span className="font-bold text-leaf">טיפ קטן:</span>{' '}
          לא צריך למצוא משפט מושלם. מספיק משפט קצר אחד כדי להתחיל.
        </p>
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="flex items-center gap-2 shrink-0">
        <input
          dir="rtl"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          disabled={isLoading}
          placeholder="כתוב/י בקצרה מה הסיטואציה..."
          className="flex-1 rounded-full bg-white dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 px-4 py-3 text-sm shadow-soft focus:outline-none focus:border-violet2 transition disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={!draft.trim() || isLoading}
          aria-label="שלח"
          className="size-12 rounded-full bg-violet2 text-white grid place-items-center shadow-pop active:scale-95 disabled:opacity-40 transition"
        >
          <Send size={18} />
        </button>
      </form>

    </div>
  );
}
