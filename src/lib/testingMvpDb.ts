import { supabase } from './supabaseClient';
import { getCurrent } from './studentStore';
import type { TestingMvpSession } from './testingMvpStore';

/**
 * Fire-and-forget: upserts the current student + the given session into Supabase.
 * Never throws — errors are logged via console.warn so the app keeps working offline.
 */
export async function dbSyncSession(session: TestingMvpSession): Promise<void> {
  if (!supabase) {
    console.warn('[Supabase] client not initialised — check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local');
    return;
  }

  const student = getCurrent();
  if (!student) {
    console.warn('[Supabase] dbSyncSession: no current student, skipping');
    return;
  }

  // ── 1. Upsert student ────────────────────────────────────────────────────────
  const studentPayload = { id: student.id, email: student.email, name: student.name };
  console.log('[Supabase] upsert students', studentPayload);

  const { error: studentError } = await supabase
    .from('students')
    .upsert(studentPayload, { onConflict: 'id' });

  if (studentError) {
    console.warn('[Supabase] Failed to upsert student', { error: studentError, payload: studentPayload });
    return;
  } else {
    console.log('[Supabase] students upsert OK', { studentId: student.id });
  }

  // ── 2. Upsert session ────────────────────────────────────────────────────────
  const sessionPayload = {
    id:                   session.sessionId,
    student_id:           student.id,
    created_at:           session.createdAt,
    status:               session.status,
    onboarding_answers:   session.onboardingAnswers,
    assigned_scenario_id: session.assignedScenarioId,
    response_text:        null,
    used_dont_know:       session.usedDontKnow,
    completed_at:         session.completedAt,
    summary_answers:      session.summaryAnswers,
    summary_completed_at: session.summaryCompletedAt,
    feedback_viewed_at:   session.feedbackViewedAt,
    chat_messages:        null,
  };
  console.log('[Supabase] upsert testing_mvp_sessions', {
    id: sessionPayload.id,
    student_id: sessionPayload.student_id,
    status: sessionPayload.status,
    assigned_scenario_id: sessionPayload.assigned_scenario_id,
    has_local_response_text: Boolean(session.responseText),
    used_dont_know: sessionPayload.used_dont_know,
    completed_at: sessionPayload.completed_at,
    has_summary_answers: Boolean(sessionPayload.summary_answers),
    feedback_viewed_at: sessionPayload.feedback_viewed_at,
    chat_messages: null,
  });

  const { error: sessionError } = await supabase
    .from('testing_mvp_sessions')
    .upsert(sessionPayload, { onConflict: 'id' });

  if (sessionError) {
    console.warn('[Supabase] Failed to upsert session', {
      error: sessionError,
      sessionId: session.sessionId,
    });
  } else {
    console.log('[Supabase] testing_mvp_sessions upsert OK', { sessionId: session.sessionId });
  }
}
