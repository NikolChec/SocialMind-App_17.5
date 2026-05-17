import { useCallback, useEffect, useRef, useState } from 'react';

// Minimal types for the prefixed WebKit speech recognition API — not in lib.dom.
// We type only the surface we actually use.
interface SRAlternative { transcript: string; confidence: number }
interface SRResult { isFinal: boolean; readonly length: number; [index: number]: SRAlternative }
interface SRResultList { readonly length: number; [index: number]: SRResult }
interface SREvent extends Event { resultIndex: number; results: SRResultList }
interface SRErrorEvent extends Event { error: string }
interface SpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((this: SpeechRecognition, ev: SREvent) => void) | null;
  onerror: ((this: SpeechRecognition, ev: SRErrorEvent) => void) | null;
  onend: ((this: SpeechRecognition) => void) | null;
}
type SRCtor = new () => SpeechRecognition;

declare global {
  interface Window {
    SpeechRecognition?: SRCtor;
    webkitSpeechRecognition?: SRCtor;
  }
}

function getRecognitionCtor(): SRCtor | null {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null;
}

export function isSttSupported(): boolean {
  return getRecognitionCtor() !== null;
}

export function isTtsSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

// i18next stores 'en' / 'he' / 'ru'. The Web Speech APIs want BCP 47 tags.
export function toBcp47(lang: string): string {
  const base = lang.split('-')[0].toLowerCase();
  switch (base) {
    case 'he': return 'he-IL';
    case 'ru': return 'ru-RU';
    case 'en':
    default:   return 'en-US';
  }
}

/**
 * Speaks `text` using the browser's SpeechSynthesis. Cancels any utterance
 * already in flight so replies don't queue up.
 */
export function speak(text: string, lang: string): void {
  if (!isTtsSupported()) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = toBcp47(lang);
  u.rate = 1.0;
  u.pitch = 1.0;
  synth.speak(u);
}

export function cancelSpeech(): void {
  if (!isTtsSupported()) return;
  window.speechSynthesis.cancel();
}

export type SpeechError = 'not-allowed' | 'no-speech' | 'aborted' | 'audio-capture' | 'network' | 'other';

interface UseSpeechOptions {
  lang: string;
  /** Called every time we have a (possibly interim) transcript while listening. */
  onTranscript: (text: string, isFinal: boolean) => void;
}

interface UseSpeechReturn {
  sttSupported: boolean;
  ttsSupported: boolean;
  listening: boolean;
  error: SpeechError | null;
  start: () => void;
  stop: () => void;
  clearError: () => void;
}

/**
 * Manage one SpeechRecognition instance for the lifetime of the component.
 * Cleans up on unmount (stops recognition and cancels any TTS in flight).
 */
export function useSpeech({ lang, onTranscript }: UseSpeechOptions): UseSpeechReturn {
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<SpeechError | null>(null);
  const recRef = useRef<SpeechRecognition | null>(null);
  const onTranscriptRef = useRef(onTranscript);
  onTranscriptRef.current = onTranscript;

  const sttSupported = isSttSupported();
  const ttsSupported = isTtsSupported();

  // Build the recognition object lazily on first start. The Ctor itself is
  // cheap, but some browsers (mobile Safari) only construct mic permission
  // state at first .start() call, so this delay is intentional.
  const ensureRecognition = useCallback((): SpeechRecognition | null => {
    if (recRef.current) return recRef.current;
    const Ctor = getRecognitionCtor();
    if (!Ctor) return null;
    const rec = new Ctor();
    rec.continuous = false;          // stop on silence — one utterance per click
    rec.interimResults = true;       // show partial transcripts as the user speaks
    rec.maxAlternatives = 1;
    rec.onresult = (ev) => {
      let interim = '';
      let final = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const result = ev.results[i];
        const alt = result[0];
        if (result.isFinal) final += alt.transcript;
        else interim += alt.transcript;
      }
      const merged = (final + interim).trim();
      if (merged) onTranscriptRef.current(merged, final.length > 0);
    };
    rec.onerror = (ev) => {
      const known: SpeechError[] = ['not-allowed', 'no-speech', 'aborted', 'audio-capture', 'network'];
      setError((known as string[]).includes(ev.error) ? (ev.error as SpeechError) : 'other');
    };
    rec.onend = () => setListening(false);
    recRef.current = rec;
    return rec;
  }, []);

  const start = useCallback(() => {
    setError(null);
    const rec = ensureRecognition();
    if (!rec) {
      setError('other');
      return;
    }
    rec.lang = toBcp47(lang);
    try {
      rec.start();
      setListening(true);
    } catch {
      // start() throws if recognition is already running — treat as no-op.
      setListening(true);
    }
  }, [ensureRecognition, lang]);

  const stop = useCallback(() => {
    const rec = recRef.current;
    if (!rec) return;
    try { rec.stop(); } catch { /* not running */ }
    setListening(false);
  }, []);

  const clearError = useCallback(() => setError(null), []);

  // Stop recognition and cancel any TTS in flight when the component unmounts.
  useEffect(() => {
    return () => {
      const rec = recRef.current;
      if (rec) {
        try { rec.abort(); } catch { /* ignore */ }
      }
      cancelSpeech();
    };
  }, []);

  return { sttSupported, ttsSupported, listening, error, start, stop, clearError };
}
