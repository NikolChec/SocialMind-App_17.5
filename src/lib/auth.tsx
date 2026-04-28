import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { ChildAuthUser } from '@socialmind/shared';
import { api, getToken, setToken } from './api';

interface AuthCtx {
  child: ChildAuthUser | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [child, setChild] = useState<ChildAuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const { i18n } = useTranslation();

  useEffect(() => {
    const token = getToken();
    if (!token) { setLoading(false); return; }
    api.me()
      .then((c) => {
        setChild(c);
        if (c.preferred_lang && c.preferred_lang !== i18n.language) {
          i18n.changeLanguage(c.preferred_lang);
        }
      })
      .catch(() => setToken(null))
      .finally(() => setLoading(false));
  }, [i18n]);

  async function login(username: string, password: string) {
    const res = await api.login(username, password);
    setToken(res.token);
    setChild(res.child);
    if (res.child.preferred_lang && res.child.preferred_lang !== i18n.language) {
      i18n.changeLanguage(res.child.preferred_lang);
    }
  }

  function logout() {
    setToken(null);
    setChild(null);
  }

  return <Ctx.Provider value={{ child, loading, login, logout }}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth outside AuthProvider');
  return v;
}
