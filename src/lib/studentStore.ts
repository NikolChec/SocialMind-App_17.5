// LocalStorage-backed student profile + practice history.
//
// MVP/hackathon scope: no real backend, no real auth — passwords are stored in
// plaintext under `socialmind.student.profiles.<email>`. Acceptable for the
// demo, NOT acceptable for production.

const PROFILES_KEY = 'socialmind.student.profiles';
const CURRENT_KEY = 'socialmind.student.current';

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface PracticeHistoryItem {
  id: string;
  title: string;
  date: string;
  status: 'completed';
  feedbackSummary: string;
}

export interface StudentProfile {
  id: string;
  name: string;
  age: number;
  grade: number;
  email: string;
  password: string;
  classCode?: string;
  firstLoginCompleted: boolean;
  questionnaireCompleted: boolean;
  guideSeen: boolean;
  focusAreas: string[];
  mainChallenge: string;
  currentFeelings: string[];
  confidenceLevel: number;
  preferredDifficulty: Difficulty;
  weeklyGoal: string;
  completedPractices: number;
  streakDays: number;
  lastPracticeDate: string | null;
  practiceHistory: PracticeHistoryItem[];
  createdAt: string;
}

type ProfilesMap = Record<string, StudentProfile>;

function readProfiles(): ProfilesMap {
  try {
    const raw = localStorage.getItem(PROFILES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as ProfilesMap;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeProfiles(profiles: ProfilesMap) {
  localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
}

function keyFor(email: string): string {
  return email.trim().toLowerCase();
}

function genId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `s_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export interface SignUpInput {
  name: string;
  age: number;
  grade: number;
  email: string;
  password: string;
  classCode?: string;
}

export class StudentStoreError extends Error {
  constructor(public code: 'email_taken' | 'not_found' | 'wrong_password') {
    super(code);
  }
}

export function signUp(input: SignUpInput): StudentProfile {
  const profiles = readProfiles();
  const key = keyFor(input.email);
  if (profiles[key]) throw new StudentStoreError('email_taken');

  const profile: StudentProfile = {
    id: genId(),
    name: input.name.trim(),
    age: input.age,
    grade: input.grade,
    email: key,
    password: input.password,
    classCode: input.classCode?.trim() || undefined,
    firstLoginCompleted: false,
    questionnaireCompleted: false,
    guideSeen: false,
    focusAreas: [],
    mainChallenge: '',
    currentFeelings: [],
    confidenceLevel: 0,
    preferredDifficulty: 'easy',
    weeklyGoal: '',
    completedPractices: 0,
    streakDays: 0,
    lastPracticeDate: null,
    practiceHistory: [],
    createdAt: new Date().toISOString(),
  };

  profiles[key] = profile;
  writeProfiles(profiles);
  setCurrentEmail(key);
  return profile;
}

export function login(email: string, password: string): StudentProfile {
  const profiles = readProfiles();
  const key = keyFor(email);
  const profile = profiles[key];
  if (!profile) throw new StudentStoreError('not_found');
  if (profile.password !== password) throw new StudentStoreError('wrong_password');
  setCurrentEmail(key);
  return profile;
}

export function getCurrent(): StudentProfile | null {
  const email = localStorage.getItem(CURRENT_KEY);
  if (!email) return null;
  const profiles = readProfiles();
  return profiles[email] ?? null;
}

function setCurrentEmail(email: string) {
  localStorage.setItem(CURRENT_KEY, email);
}

export function clearCurrent() {
  localStorage.removeItem(CURRENT_KEY);
}

// Apply a partial update to the currently-signed-in profile. Returns the updated
// profile, or null if nobody is signed in.
export function updateCurrent(patch: Partial<StudentProfile>): StudentProfile | null {
  const profiles = readProfiles();
  const email = localStorage.getItem(CURRENT_KEY);
  if (!email) return null;
  const existing = profiles[email];
  if (!existing) return null;
  // Never let a partial update accidentally change identity fields.
  const next: StudentProfile = {
    ...existing,
    ...patch,
    id: existing.id,
    email: existing.email,
    createdAt: existing.createdAt,
  };
  profiles[email] = next;
  writeProfiles(profiles);
  return next;
}

// Append a completed practice to history and roll forward the streak/counter.
export function recordPractice(item: Omit<PracticeHistoryItem, 'date' | 'status'>): StudentProfile | null {
  const profiles = readProfiles();
  const email = localStorage.getItem(CURRENT_KEY);
  if (!email) return null;
  const existing = profiles[email];
  if (!existing) return null;

  const today = new Date().toISOString().slice(0, 10);
  const last = existing.lastPracticeDate;
  let streak = existing.streakDays;
  if (last === today) {
    // already practiced today — streak unchanged
  } else if (last && daysBetween(last, today) === 1) {
    streak += 1;
  } else {
    streak = 1;
  }

  const next: StudentProfile = {
    ...existing,
    completedPractices: existing.completedPractices + 1,
    streakDays: streak,
    lastPracticeDate: today,
    practiceHistory: [
      { ...item, date: new Date().toISOString(), status: 'completed' as const },
      ...existing.practiceHistory,
    ].slice(0, 50),
  };
  profiles[email] = next;
  writeProfiles(profiles);
  return next;
}

function daysBetween(a: string, b: string): number {
  const da = Date.parse(a);
  const db = Date.parse(b);
  return Math.round(Math.abs(db - da) / 86_400_000);
}

// ---------- Daily mission checkboxes ----------
//
// Keyed by today's date so check states reset each day automatically. Not tied
// to the StudentProfile because these are ephemeral demo data — losing them on
// midnight is the right behavior.

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function dailyKey(): string {
  return `socialmind.student.daily.${todayKey()}`;
}

export function getDailyMissionsState(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(dailyKey());
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, boolean>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function toggleDailyMission(id: string): Record<string, boolean> {
  const map = getDailyMissionsState();
  map[id] = !map[id];
  localStorage.setItem(dailyKey(), JSON.stringify(map));
  return map;
}
