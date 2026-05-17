/// <reference types="vite/client" />

// The post-rewrite app is localStorage-only for auth, profile, missions, and
// progress. The only thing we still call the backend for is the AI chat stream
// (used by practiceAi and helperAi). When the backend isn't reachable, those
// modules fall back to canned responses, so the entire app works offline.

// In dev (Vite served), `/api/*` is proxied to localhost:4000.
// In packaged builds (Electron uses file://, Capacitor uses capacitor://),
// there is no proxy, so we need an absolute backend URL. VITE_API_BASE is set
// at build time and is the source of truth there.
const isHttpServed = window.location.protocol === 'http:' || window.location.protocol === 'https:';
const API_BASE: string =
  (import.meta.env.VITE_API_BASE as string | undefined) ??
  (isHttpServed ? '' : 'http://localhost:4000');

export interface HelperMessage {
  role: 'user' | 'assistant';
  content: string;
}

export const api = {
  // Streaming chat. Calls onDelta(text) for each chunk arriving from the model.
  // Returns the final assembled reply when the stream ends. Throws on network
  // or HTTP error — callers should catch and fall back.
  helperChatStream: async (
    messages: HelperMessage[],
    lang: string,
    onDelta: (delta: string) => void,
  ): Promise<string> => {
    const res = await fetch(`${API_BASE}/api/child/helper/chat/stream`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: messages.map((m) => ({ role: m.role, content: m.content })),
        lang,
      }),
    });
    if (!res.ok || !res.body) {
      throw new Error(`stream_failed: HTTP ${res.status}`);
    }
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let leftover = '';
    let assembled = '';
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      leftover += decoder.decode(value, { stream: true });
      const events = leftover.split('\n\n');
      leftover = events.pop() ?? '';
      for (const evt of events) {
        const line = evt.split('\n').find((l) => l.startsWith('data: '));
        if (!line) continue;
        try {
          const payload = JSON.parse(line.slice(6));
          if (payload.delta) { assembled += payload.delta; onDelta(payload.delta); }
          if (payload.error) throw new Error(payload.error);
        } catch { /* skip malformed event */ }
      }
    }
    return assembled;
  },
};
