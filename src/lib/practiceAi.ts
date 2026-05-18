// Practice mode AI logic.
//
// Tries the existing SSE helper endpoint first (real model with the persona
// prompted via the leading message), then falls back to a canned conversational
// stub if the backend isn't reachable. The MVP demo currently runs without a
// backend, so the canned path is what'll actually fire in practice.

import { api, type HelperMessage } from './api';
import { detectCrisis, SAFETY_MESSAGE } from './safety';

export const PRACTICE_SCENARIO = {
  id: 'joining_group_break',
  title: 'Joining a Group During Break',
  description:
    'You see a few students talking during break. You want to join the conversation, but you are not sure how to start.',
  character: {
    name: 'Noa',
    grade: '9th grade',
    description: 'Noa is friendly, but she is already in the middle of a conversation with other students.',
  },
  opening: "Hey, we're talking about what to do after school.",
} as const;

// Sent as a leading user turn so the backend model has the persona context.
// The backend has its own system prompt for the Helper, so this in-band
// instruction is best-effort — if the backend overrides it, the conversation
// still works because it's framed as roleplay.
const PERSONA_BRIEFING = `Please roleplay with me. You are a 9th-grade student named Noa, on school break, talking with friends. I am another student trying to join your conversation. Stay in character as Noa. Reply naturally, briefly, and not too perfectly — no more than 2 sentences. If I respond well, keep the chat going. If my reply is unclear, gently give me another opening. Do not break character or give therapy or feedback inside the conversation.`;

export interface PracticeTurn {
  role: 'noa' | 'me';
  text: string;
  // Marks a Noa reply that broke character to deliver a safety message.
  // Optional + backwards-compatible with PracticeFeedbackPage consumers.
  safety?: boolean;
}

export type NoaReplySource = 'streamed' | 'canned' | 'safety';

export interface NoaReply {
  text: string;
  source: NoaReplySource;
}

/**
 * Get Noa's next reply.
 *
 * - Runs a safety filter on the student's last message FIRST. If self-harm,
 *   suicide, severe distress, or body-shaming language is detected, returns
 *   a supportive safety message and never contacts the model.
 * - Otherwise streams via SSE (calling onDelta for each chunk) when the
 *   backend is reachable.
 * - Falls back to a canned reply on any error or empty response. onDelta is
 *   NOT called on the canned/safety paths — the caller must seed its render
 *   buffer from the returned text in that case.
 */
export async function getNoaReply(
  conversation: PracticeTurn[],
  lang: string,
  onDelta: (delta: string) => void,
): Promise<NoaReply> {
  // Safety filter — runs BEFORE the AI call so flagged content never leaves
  // the device. The student's most recent message is the one being evaluated.
  const lastUser = [...conversation].reverse().find((t) => t.role === 'me');
  if (lastUser && detectCrisis(lastUser.text).triggered) {
    return { text: SAFETY_MESSAGE, source: 'safety' };
  }

  // Frame the conversation for the backend: persona briefing + Noa's opener +
  // the actual back-and-forth. Mapping: 'me' → user, 'noa' → assistant.
  const apiMessages: HelperMessage[] = [
    { role: 'user', content: PERSONA_BRIEFING },
    { role: 'assistant', content: PRACTICE_SCENARIO.opening },
    ...conversation.map<HelperMessage>((t) => ({
      role: t.role === 'me' ? 'user' : 'assistant',
      content: t.text,
    })),
  ];

  try {
    const reply = await api.helperChatStream(apiMessages, lang, onDelta);
    if (reply.trim().length === 0) throw new Error('empty_reply');
    return { text: reply, source: 'streamed' };
  } catch {
    return { text: cannedNoaReply(conversation), source: 'canned' };
  }
}

// Routes the canned reply by keyword + turn count. Keep replies < 2 sentences
// to match the persona brief.
export function cannedNoaReply(conversation: PracticeTurn[]): string {
  const userTurns = conversation.filter((t) => t.role === 'me');
  const last = userTurns[userTurns.length - 1]?.text.toLowerCase().trim() ?? '';
  const turnIndex = userTurns.length;

  if (turnIndex === 1 && /^(hi|hey|hello|sup|yo)\b/.test(last)) {
    return "Oh hey! We were just trying to figure out what to do after school. Got any ideas?";
  }
  if (/\b(my name is|i'm|im|i am)\b/.test(last)) {
    return "Cool, nice to meet you! Are you new around here?";
  }
  if (/\b(can i join|mind if i join|join you|join in|join your)\b/.test(last)) {
    return "Yeah, totally! We were just deciding between a movie and the park — what do you think?";
  }
  if (/\b(movie|film|cinema)\b/.test(last)) {
    return "Yes! Have you seen anything good lately? We can't decide what to watch.";
  }
  if (/\b(park|outside|walk)\b/.test(last)) {
    return "Same, the weather's perfect for it. Want to come with us once the bell rings?";
  }
  if (/\b(what (are|r) you|what's up|whats up|talking about)\b/.test(last)) {
    return "Honestly just complaining about homework and trying to plan something fun. What about you?";
  }
  if (/\?/.test(last)) {
    return "Good question — I think we're leaning toward a movie. Do you want to come?";
  }
  if (last.length < 6) {
    return "Yeah? Tell me more — what do you mean?";
  }

  const generic = [
    "Oh cool, I get that. Have you tried something like that before?",
    "Nice. What do you usually do after school?",
    "Same haha. Hey, do you want to grab a snack with us first?",
    "That's fun! Want to come with us today?",
  ];
  return generic[turnIndex % generic.length];
}

export interface PracticeFeedback {
  didWell: string;
  improve: string;
  sentence: string;
  nextStep: string;
}

export function analyzeConversation(conversation: PracticeTurn[]): PracticeFeedback {
  const userTurns = conversation.filter((t) => t.role === 'me');
  const turnCount = userTurns.length;
  const askedQuestion = userTurns.some((t) => /\?/.test(t.text));
  const avgLength =
    turnCount === 0 ? 0 : userTurns.reduce((a, t) => a + t.text.trim().length, 0) / turnCount;
  const shared = userTurns.some((t) => /\b(i|my|me|mine)\b/i.test(t.text));

  let didWell: string;
  if (turnCount >= 3) {
    didWell = "You kept the conversation going for several turns — that's real practice, not just one line.";
  } else if (turnCount >= 1) {
    didWell = "You tried to join the conversation instead of avoiding the situation. That's the hardest first step.";
  } else {
    didWell = "You showed up and started — sometimes that's the whole battle.";
  }

  let improve: string;
  if (askedQuestion && shared && avgLength > 25) {
    improve =
      "Your responses had nice length and you shared about yourself. Next time, try matching the other person's energy — if they're casual, keep it casual.";
  } else if (askedQuestion) {
    improve =
      "Great that you asked questions. Next time, also share a small thing about yourself — it gives the other person something to react to.";
  } else if (avgLength < 10) {
    improve =
      "Your replies were quite short. Try giving one more detail — even a single extra sentence makes the conversation feel two-way.";
  } else {
    improve =
      "Next time, try asking an open question to enter the conversation more naturally. Questions like \"What about you?\" or \"Have you ever…?\" work well.";
  }

  const sentence = "“Hey, what are you talking about? Mind if I join?”";

  const nextStep =
    "In your next practice, we'll try a similar situation with a slightly higher difficulty level.";

  return { didWell, improve, sentence, nextStep };
}
