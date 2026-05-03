/// <reference types="vite/client" />
import type {
  ChildAuthUser,
  ChildLoginResponse,
  ChildMission,
  ChildRecap,
} from '@socialmind/shared';

const TOKEN_KEY = 'socialmind.child.token';

// In dev (Vite served), `/api/*` is proxied to localhost:4000.
// In packaged builds (Electron uses file://, Capacitor iOS uses capacitor://),
// there is no proxy, so we need an absolute backend URL. VITE_API_BASE is set
// at build time and is the source of truth there.
const isHttpServed = window.location.protocol === 'http:' || window.location.protocol === 'https:';
const API_BASE: string =
  (import.meta.env.VITE_API_BASE as string | undefined) ??
  (isHttpServed ? '' : 'http://localhost:4000');

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(t: string | null) {
  if (t) localStorage.setItem(TOKEN_KEY, t);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string> | undefined),
  };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}/api${path}`, { ...init, headers, credentials: 'include' });
  if (!res.ok) {
    let body: unknown;
    try { body = await res.json(); } catch { body = await res.text(); }
    throw Object.assign(new Error(`HTTP ${res.status}`), { status: res.status, body });
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export interface HelperMessage {
  role: 'user' | 'assistant';
  content: string;
}

export const api = {
  login: (username: string, password: string) =>
    request<ChildLoginResponse | { requires_2fa: true; otp_token: string; email_hint: string; delivered: boolean }>(
      '/child/auth/login',
      { method: 'POST', body: JSON.stringify({ username, password }) }
    ),
  verifyOtp: (otp_token: string, code: string, trust_device: boolean) =>
    request<ChildLoginResponse>('/child/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ otp_token, code, trust_device }),
    }),
  me: () => request<ChildAuthUser>('/child/me'),
  setLang: (lang: string) =>
    request<{ ok: true }>('/child/auth/lang', {
      method: 'POST',
      body: JSON.stringify({ lang }),
    }),
  recap: () => request<ChildRecap>('/child/recap'),
  missions: () => request<ChildMission[]>('/child/missions'),
  completeMission: (id: string, reflection?: string, privateFromParents?: boolean) =>
    request<{ ok: true }>(`/child/missions/${id}/complete`, {
      method: 'POST',
      body: JSON.stringify({
        ...(reflection ? { reflection } : {}),
        ...(privateFromParents ? { private_from_parents: true } : {}),
      }),
    }),
  deleteMission: (id: string) =>
    request<{ ok: true }>(`/child/missions/${id}`, { method: 'DELETE' }),
  helperChat: (messages: HelperMessage[], lang: string, privateFromParents = false) =>
    request<{ reply: string }>('/child/helper/chat', {
      method: 'POST',
      body: JSON.stringify({
        messages: messages.map((m) => ({
          role: m.role === 'user' ? 'user' : 'assistant',
          content: m.content,
        })),
        lang,
        private_from_parents: privateFromParents,
      }),
    }),

  // Streaming variant. Calls onDelta(text) for each chunk arriving from the model.
  // Returns the final assembled reply when stream ends. Throws on error.
  helperChatStream: async (
    messages: HelperMessage[],
    lang: string,
    onDelta: (delta: string) => void,
    privateFromParents = false
  ): Promise<string> => {
    const token = getToken() || '';
    const res = await fetch(`${API_BASE}/api/child/helper/chat/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        messages: messages.map((m) => ({
          role: m.role === 'user' ? 'user' : 'assistant',
          content: m.content,
        })),
        lang,
        private_from_parents: privateFromParents,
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
