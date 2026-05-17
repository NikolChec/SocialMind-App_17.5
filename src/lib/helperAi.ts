// AI Help (general social-practice support) — same pattern as practiceAi.ts:
// try the SSE backend first, fall back to a canned keyword router so the
// hackathon demo always replies.

import { api, type HelperMessage } from './api';

const HELPER_BRIEFING = `You are a friendly AI helper that supports a student practicing social skills. The student is a kid or teen at school. Reply briefly (1–3 short sentences), warmly, and concretely. Offer simple sentence starters or one specific suggestion. Do not diagnose, do not give therapy, do not mention parents or psychologists — you are a practice helper.`;

export async function getHelperReply(
  conversation: { role: 'user' | 'assistant'; content: string }[],
  lang: string,
  onDelta: (delta: string) => void,
): Promise<string> {
  const apiMessages: HelperMessage[] = [
    { role: 'user', content: HELPER_BRIEFING },
    { role: 'assistant', content: 'Got it — I’m here to help. What social situation are you preparing for?' },
    ...conversation,
  ];
  try {
    const reply = await api.helperChatStream(apiMessages, lang, onDelta);
    if (reply.trim().length === 0) throw new Error('empty_reply');
    return reply;
  } catch {
    const last = [...conversation].reverse().find((m) => m.role === 'user')?.content ?? '';
    return cannedHelperReply(last);
  }
}

export function cannedHelperReply(lastUserMessage: string): string {
  const s = lastUserMessage.toLowerCase().trim();

  if (/\b(start|begin|open)\b.*\b(conversation|talk|chat)\b/.test(s) || /\bconversation starter\b/.test(s)) {
    return "Easy openers: 'Hey, what are you up to?' or 'Can I join?' — short and friendly works best. Want one for a specific situation?";
  }
  if (/\b(nervous|anxious|scared|worried|afraid|panicking)\b/.test(s)) {
    return "Totally normal. Try one slow breath in, one slow out — then say one short sentence. You don't need to be perfect; showing up counts.";
  }
  if (/\b(confidence|confident|brave)\b/.test(s)) {
    return "Confidence usually shows up *after* you start, not before. Pick the smallest first move — eye contact, a 'hey' — and let the rest follow.";
  }
  if (/\b(conflict|argument|disagree|disagreement|fight)\b/.test(s)) {
    return "Try: 'I see it a bit differently — can I share?' That sentence asks for space without making the other person wrong.";
  }
  if (/\b(ask|asking) .*\b(help|teacher|question)\b/.test(s) || /\b(ask a teacher|ask for help)\b/.test(s)) {
    return "Try: 'Excuse me, can I ask a quick question?' Teachers expect questions — it's literally their job. You can also write it down first if that helps.";
  }
  if (/\b(join|joining)\b.*\b(group|conversation|circle)\b/.test(s)) {
    return "A clean opener: 'Hey, what are you guys talking about? Mind if I join?' Then listen for one beat before adding something.";
  }
  if (/\b(say no|peer pressure|refuse|don't want)\b/.test(s)) {
    return "A short 'No thanks, not today' works — you don't owe an explanation. If it's a friend, you can add 'maybe another time'.";
  }
  if (/\b(introduce|introduction|introducing)\b/.test(s) || /\bnew (school|class|friend)\b/.test(s)) {
    return "Name + one thing about you is plenty: 'Hi, I'm ___, I just moved here.' Then ask them one short question back.";
  }
  if (/\b(present|presenting|speech|in front of)\b/.test(s)) {
    return "Pick one sentence to start with and rehearse just that one — your brain will follow once your mouth begins. Looking at one friendly face helps.";
  }
  if (/\b(lonely|alone|no friends)\b/.test(s)) {
    return "That's tough — and more common than it feels. Try one small thing today: 'Hi, can I sit here?' One reply at a time builds it up.";
  }
  if (/^(hi|hey|hello|sup|yo)\b/.test(s)) {
    return "Hi! What's on your mind today? I can help you prep for a specific social situation — joining a group, asking for help, anything like that.";
  }
  if (s.length < 4) {
    return "Tell me a bit more — what situation are you thinking about?";
  }

  return "Got it. One tip: pick the smallest first action — a 'hey', a 'can I join?', a single question — and the rest gets easier. Want a specific sentence to try?";
}
