import { testingMvpScenarios } from '../data/testingMvpScenarios';
import { dbSyncSession } from './testingMvpDb';

const STORAGE_KEY = 'socialmind.testingMvp.sessions';

export interface ChatMessage {
  role: 'scenario' | 'student';
  text: string;
  createdAt: string;
}

export interface TestingMvpSession {
  sessionId: string;
  createdAt: string;
  onboardingAnswers: Record<string, string | number> | null;
  assignedScenarioId: string | null;
  responseText: string | null;
  usedDontKnow: boolean;
  completedAt: string | null;
  status: 'in_progress' | 'completed';
  summaryAnswers: Record<string, string | number> | null;
  summaryCompletedAt: string | null;
  feedbackViewedAt: string | null;
  chatMessages: ChatMessage[] | null;
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function loadSessions(): TestingMvpSession[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as TestingMvpSession[]) : [];
  } catch {
    return [];
  }
}

function saveSessions(sessions: TestingMvpSession[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
}

function updateSession(
  sessionId: string,
  patch: Partial<TestingMvpSession>,
): TestingMvpSession | null {
  const sessions = loadSessions();
  const idx = sessions.findIndex((s) => s.sessionId === sessionId);
  if (idx === -1) return null;
  sessions[idx] = { ...sessions[idx], ...patch };
  saveSessions(sessions);
  return sessions[idx];
}

export function createTestingMvpSession(): TestingMvpSession {
  const session: TestingMvpSession = {
    sessionId: generateId(),
    createdAt: new Date().toISOString(),
    onboardingAnswers: null,
    assignedScenarioId: null,
    responseText: null,
    usedDontKnow: false,
    completedAt: null,
    status: 'in_progress',
    summaryAnswers: null,
    summaryCompletedAt: null,
    feedbackViewedAt: null,
    chatMessages: null,
  };
  const sessions = loadSessions();
  sessions.push(session);
  saveSessions(sessions);
  dbSyncSession(session).catch(() => {});
  return session;
}

export function createTestingMvpSessionWithOnboarding(
  onboardingAnswers: Record<string, string | number>,
  assignedScenarioId: string,
): TestingMvpSession {
  const session: TestingMvpSession = {
    sessionId: generateId(),
    createdAt: new Date().toISOString(),
    onboardingAnswers,
    assignedScenarioId,
    responseText: null,
    usedDontKnow: false,
    completedAt: null,
    status: 'in_progress',
    summaryAnswers: null,
    summaryCompletedAt: null,
    feedbackViewedAt: null,
    chatMessages: null,
  };
  const sessions = loadSessions();
  sessions.push(session);
  saveSessions(sessions);
  dbSyncSession(session).catch(() => {});
  return session;
}

export function saveTestingOnboardingAnswers(
  sessionId: string,
  answers: Record<string, string | number>,
): void {
  const updated = updateSession(sessionId, { onboardingAnswers: answers });
  if (updated) dbSyncSession(updated).catch(() => {});
}

export function saveAssignedScenario(sessionId: string, scenarioId: string): void {
  const updated = updateSession(sessionId, { assignedScenarioId: scenarioId });
  if (updated) dbSyncSession(updated).catch(() => {});
}

export function saveChatMessages(sessionId: string, messages: ChatMessage[]): void {
  updateSession(sessionId, { chatMessages: messages });
}

export function syncTestingMvpScenarioProgress(
  sessionId: string,
  chatMessages: ChatMessage[],
): void {
  console.log('[TestingMvp] syncTestingMvpScenarioProgress', {
    sessionId,
    chatMessageCount: chatMessages.length,
  });
  const updated = updateSession(sessionId, {
    chatMessages,
    responseText: null,
    status: 'in_progress',
  });
  if (updated) dbSyncSession(updated).catch(() => {});
}

export function completeTestingMvpScenarioSession(
  sessionId: string,
  responseText: string,
  usedDontKnow: boolean,
  chatMessages: ChatMessage[],
): void {
  console.log('[TestingMvp] completeTestingMvpScenarioSession', {
    sessionId,
    responseLength: responseText.length,
    usedDontKnow,
    chatMessageCount: chatMessages.length,
  });
  const updated = updateSession(sessionId, {
    responseText,
    usedDontKnow,
    chatMessages,
    status: 'completed',
    completedAt: new Date().toISOString(),
  });
  if (updated) dbSyncSession(updated).catch(() => {});
}

export function savePracticeResponse(
  sessionId: string,
  responseText: string,
  usedDontKnow: boolean,
): void {
  console.log('[TestingMvp] savePracticeResponse', {
    sessionId,
    responseLength: responseText.length,
    usedDontKnow,
  });
  const updated = updateSession(sessionId, { responseText, usedDontKnow });
  if (updated) dbSyncSession(updated).catch(() => {});
}

export function completeTestingMvpSession(sessionId: string): void {
  console.log('[TestingMvp] completeTestingMvpSession', sessionId);
  const updated = updateSession(sessionId, {
    status: 'completed',
    completedAt: new Date().toISOString(),
  });
  if (updated) dbSyncSession(updated).catch(() => {});
}

export function saveTestingSummaryAnswers(
  sessionId: string,
  summaryAnswers: Record<string, string | number>,
): void {
  console.log('[TestingMvp] saveTestingSummaryAnswers', {
    sessionId,
    answerCount: Object.keys(summaryAnswers).length,
  });
  const updated = updateSession(sessionId, {
    summaryAnswers,
    summaryCompletedAt: new Date().toISOString(),
  });
  if (updated) dbSyncSession(updated).catch(() => {});
}

export function getLatestTestingMvpSession(): TestingMvpSession | null {
  const sessions = loadSessions();
  if (sessions.length === 0) return null;
  return sessions[sessions.length - 1];
}

export function getTestingMvpSessions(): TestingMvpSession[] {
  return loadSessions();
}

export function markLatestTestingMvpFeedbackViewed(): void {
  const sessions = loadSessions();
  if (sessions.length === 0) return;
  const last = sessions[sessions.length - 1];
  if (!last.feedbackViewedAt) {
    sessions[sessions.length - 1] = { ...last, feedbackViewedAt: new Date().toISOString() };
    saveSessions(sessions);
    dbSyncSession(sessions[sessions.length - 1]).catch(() => {});
  }
}

export function getCompletedTestingMvpSessionCount(): number {
  return loadSessions().filter((s) => s.status === 'completed').length;
}

// Creates a new practice session reusing existing onboarding answers but
// picking a DIFFERENT scenario from the last completed one — no questionnaire repeat.
export function startRepeatTestingMvpSession(): TestingMvpSession {
  const sessions = loadSessions();
  const source =
    [...sessions].reverse().find((s) => s.onboardingAnswers !== null) ??
    sessions[sessions.length - 1];

  const allIds = testingMvpScenarios.map((s) => s.id);
  const lastId = source?.assignedScenarioId ?? null;
  const candidates = allIds.filter((id) => id !== lastId);
  const pool = candidates.length > 0 ? candidates : allIds;
  const newScenarioId = pool[Math.floor(Math.random() * pool.length)];

  const session: TestingMvpSession = {
    sessionId: generateId(),
    createdAt: new Date().toISOString(),
    onboardingAnswers: source?.onboardingAnswers ?? null,
    assignedScenarioId: newScenarioId,
    responseText: null,
    usedDontKnow: false,
    completedAt: null,
    status: 'in_progress',
    summaryAnswers: null,
    summaryCompletedAt: null,
    feedbackViewedAt: null,
    chatMessages: null,
  };
  console.log('[TestingMvp] startRepeatTestingMvpSession', {
    newScenarioId,
    sessionId: session.sessionId,
    previousScenario: lastId,
  });
  sessions.push(session);
  saveSessions(sessions);
  dbSyncSession(session).catch(() => {});
  return session;
}
