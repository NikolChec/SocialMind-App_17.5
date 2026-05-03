import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { ChildAuthUser } from '@socialmind/shared';
import { api, getToken, setToken } from './api';

export interface OtpChallenge {
  otp_token: string;
  email_hint: string;
  delivered: boolean;
}

interface AuthCtx {
  child: ChildAuthUser | null;
  loading: boolean;
  /** Returns null when login completed; returns a challenge when 2FA is required. */
  login: (username: string, password: string) => Promise<OtpChallenge | null>;
  verifyOtp: (otp_token: string, code: string, trust_device: boolean) => Promise<void>;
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

  async function login(username: string, password: string): Promise<OtpChallenge | null> {
    const res = await api.login(username, password);
    if ('requires_2fa' in res) {
      return { otp_token: res.otp_token, email_hint: res.email_hint, delivered: res.delivered };
    }
    setToken(res.token);
    setChild(res.child);
    if (res.child.preferred_lang && res.child.preferred_lang !== i18n.language) {
      i18n.changeLanguage(res.child.preferred_lang);
    }
    return null;
  }

  async function verifyOtp(otp_token: string, code: string, trust_device: boolean) {
    const res = await api.verifyOtp(otp_token, code, trust_device);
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

  return <Ctx.Provider value={{ child, loading, login, verifyOtp, logout }}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth outside AuthProvider');
  return v;
}
