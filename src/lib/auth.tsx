import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  clearCurrent,
  getCurrent,
  login as storeLogin,
  signUp as storeSignUp,
  StudentStoreError,
  updateCurrent,
  type SignUpInput,
  type StudentProfile,
} from './studentStore';

interface AuthCtx {
  student: StudentProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<StudentProfile>;
  signUp: (input: SignUpInput) => Promise<StudentProfile>;
  /** Mutate the active profile (used by onboarding / practice flow). */
  updateProfile: (patch: Partial<StudentProfile>) => StudentProfile | null;
  /** Force-refresh `student` from localStorage (e.g. after a recordPractice call). */
  refresh: () => void;
  logout: () => void;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setStudent(getCurrent());
    setLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const p = storeLogin(email, password);
    setStudent(p);
    return p;
  }, []);

  const signUp = useCallback(async (input: SignUpInput) => {
    const p = storeSignUp(input);
    setStudent(p);
    return p;
  }, []);

  const updateProfile = useCallback((patch: Partial<StudentProfile>) => {
    const next = updateCurrent(patch);
    if (next) setStudent(next);
    return next;
  }, []);

  const refresh = useCallback(() => {
    setStudent(getCurrent());
  }, []);

  const logout = useCallback(() => {
    clearCurrent();
    setStudent(null);
  }, []);

  return (
    <Ctx.Provider value={{ student, loading, login, signUp, updateProfile, refresh, logout }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth outside AuthProvider');
  return v;
}

export { StudentStoreError };
