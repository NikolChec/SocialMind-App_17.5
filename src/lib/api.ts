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

  const res = await fetch(`${API_BASE}/api${path}`, { ...init, headers });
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
    request<ChildLoginResponse>('/child/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  me: () => request<ChildAuthUser>('/child/me'),
  setLang: (lang: string) =>
    request<{ ok: true }>('/child/auth/lang', {
      method: 'POST',
      body: JSON.stringify({ lang }),
    }),
  recap: () => request<ChildRecap>('/child/recap'),
  missions: () => request<ChildMission[]>('/child/missions'),
  completeMission: (id: string, reflection?: string) =>
    request<{ ok: true }>(`/child/missions/${id}/complete`, {
      method: 'POST',
      body: JSON.stringify(reflection ? { reflection } : {}),
    }),
  helperChat: (messages: HelperMessage[], lang: string) =>
    request<{ reply: string }>('/child/helper/chat', {
      method: 'POST',
      body: JSON.stringify({
        messages: messages.map((m) => ({
          role: m.role === 'user' ? 'user' : 'assistant',
          content: m.content,
        })),
        lang,
      }),
    }),
};
