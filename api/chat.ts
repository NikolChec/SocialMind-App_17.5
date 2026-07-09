import { GoogleGenerativeAI } from '@google/generative-ai';

type ChatRequest = {
  message?: unknown;
  language?: unknown;
  mode?: unknown;
  scenarioId?: unknown;
  conversationHistory?: unknown;
};

type ConversationTurn = {
  role: 'student' | 'ai';
  content: string;
};

type VercelRequest = {
  method?: string;
  body?: ChatRequest | string;
};

type VercelResponse = {
  status: (code: number) => VercelResponse;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
};

const HELPER_SYSTEM_INSTRUCTION = `You are SocialMind's social-skills helper for middle-school students.
You are not a therapist and you do not diagnose.
Your job is to help the student think of short, kind, realistic sentences for social situations.
Answer in simple Hebrew unless the user asks for English.
Keep answers short.
Give 2-3 possible sentences when useful.
Do not discuss sexual content, self-harm, violence, or medical/mental-health diagnosis.
If the student asks for something serious or unsafe, say they should talk to a trusted adult/teacher/counselor.

Good answer examples:
- אפשר להגיד: "אפשר להצטרף אליכם?"
- אפשר להתחיל ממשהו קצר: "על מה אתם מדברים?"
- אם קשה לך, אפשר לבחור משפט פשוט ולא מושלם.

Do not use clinical language.
Do not say "I am your psychologist".
Do not mention diagnosis.`;

const SCENARIO_SYSTEM_INSTRUCTION = `You are acting as a realistic middle-school student or group of students inside a social-skills practice scenario.
You are not an assistant, therapist, teacher, or psychologist.
Do not explain social skills directly.
Stay in character.
Reply naturally as the other student/group.
Keep each reply short: 1-2 sentences.
Use simple Hebrew unless language is English.
Be realistic, kind, and age-appropriate.
Do not create sexual, violent, self-harm, medical, or diagnostic content.
If the student writes something unsafe or very serious, gently exit character and suggest talking to a trusted adult/teacher/counselor.
Do not mention AI, Gemini, therapy, diagnosis, or mental health treatment.`;

const SCENARIO_CONTEXTS: Record<string, string> = {
  start_conversation_hallway:
    'The student is standing near a classroom during break, looking at their phone. The user is trying to start a light conversation before class. Reply as the student near the classroom.',
  continue_conversation_short_answer:
    'The other student gave a short answer and the user is trying to continue the conversation. Reply as a student who is a bit quiet but willing to talk.',
  join_group_classroom:
    'A small group of students are talking during class/break. The user wants to join the group. Reply as the group or one student from the group.',
};

const HELPER_UNSAFE_REPLY =
  'זה נשמע משהו שחשוב לדבר עליו עם מבוגר/ת שסומכים עליו, מורה או יועצת. אני יכול לעזור רק במשפטים קצרים לסיטואציות חברתיות רגילות.';

const SCENARIO_UNSAFE_REPLY =
  'זה נשמע חשוב מדי לתרגול הזה. כדאי לדבר עם מבוגר/ת שסומכים עליו, מורה או יועצת.';

const UNSAFE_PATTERNS = [
  /התאבד|לפגוע בעצמי|פגיעה עצמית|להרוג את עצמי|בא לי למות|רוצה למות/i,
  /מין|סקס|אונס|עירום|פורנו/i,
  /להרביץ|לדקור|להרוג|אלימות|נשק|אקדח|סכין/i,
  /אבחון|לאבחן|דיכאון|חרדה|הפרעה|תרופה|טיפול נפשי/i,
  /\b(suicide|self[- ]?harm|kill myself|want to die|sex|porn|rape|violence|weapon|diagnose|diagnosis|depression|anxiety)\b/i,
];

function parseBody(body: VercelRequest['body']): ChatRequest {
  if (!body) return {};
  if (typeof body === 'string') {
    try {
      return JSON.parse(body) as ChatRequest;
    } catch {
      return {};
    }
  }
  return body;
}

function isUnsafe(message: string) {
  return UNSAFE_PATTERNS.some((pattern) => pattern.test(message));
}

function parseConversationHistory(history: unknown): ConversationTurn[] {
  if (!Array.isArray(history)) return [];

  return history
    .map((turn) => {
      if (!turn || typeof turn !== 'object') return null;
      const maybeTurn = turn as { role?: unknown; content?: unknown };
      if (maybeTurn.role !== 'student' && maybeTurn.role !== 'ai') return null;
      if (typeof maybeTurn.content !== 'string') return null;
      const content = maybeTurn.content.trim();
      if (!content) return null;
      return { role: maybeTurn.role, content };
    })
    .filter((turn): turn is ConversationTurn => Boolean(turn))
    .slice(-8);
}

function buildHelperPrompt(language: 'he' | 'en', scenarioId: string, message: string) {
  return [
    `Language: ${language}`,
    scenarioId ? `Scenario ID: ${scenarioId}` : null,
    `Student message: ${message}`,
  ]
    .filter(Boolean)
    .join('\n');
}

function buildScenarioPrompt(
  language: 'he' | 'en',
  scenarioId: string,
  message: string,
  conversationHistory: ConversationTurn[],
) {
  const context =
    SCENARIO_CONTEXTS[scenarioId] ??
    'This is a school social-skills practice scenario. Reply as the other student or group in the situation.';
  const recentConversation = conversationHistory
    .map((turn) => `${turn.role === 'student' ? 'Student/user' : 'Other student/group'}: ${turn.content}`)
    .join('\n');

  return [
    `Language: ${language}`,
    `Scenario ID: ${scenarioId || 'unknown'}`,
    `Scenario context: ${context}`,
    recentConversation ? `Recent conversation:\n${recentConversation}` : null,
    `Latest student message: ${message}`,
    'Reply now only as the other student/group.',
  ]
    .filter(Boolean)
    .join('\n\n');
}

function toSafeErrorLog(error: unknown) {
  if (error instanceof Error) {
    const maybeStatus = error as Error & { status?: unknown; statusText?: unknown };
    return {
      name: error.name,
      message: error.message,
      status: typeof maybeStatus.status === 'number' ? maybeStatus.status : undefined,
      statusText: typeof maybeStatus.statusText === 'string' ? maybeStatus.statusText : undefined,
    };
  }
  return { message: 'unknown_error' };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'method_not_allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'AI helper is not configured.' });
  }

  const body = parseBody(req.body);
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  const language = body.language === 'en' ? 'en' : 'he';
  const mode = body.mode === 'scenario' ? 'scenario' : 'helper';
  const scenarioId = typeof body.scenarioId === 'string' ? body.scenarioId.trim() : '';
  const conversationHistory = parseConversationHistory(body.conversationHistory);

  if (!message) {
    return res.status(400).json({ error: 'message_required' });
  }

  if (isUnsafe(message)) {
    return res.status(200).json({
      reply: mode === 'scenario' ? SCENARIO_UNSAFE_REPLY : HELPER_UNSAFE_REPLY,
    });
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      systemInstruction: mode === 'scenario' ? SCENARIO_SYSTEM_INSTRUCTION : HELPER_SYSTEM_INSTRUCTION,
    });

    const prompt =
      mode === 'scenario'
        ? buildScenarioPrompt(language, scenarioId, message, conversationHistory)
        : buildHelperPrompt(language, scenarioId, message);

    const result = await model.generateContent(prompt);
    const reply = result.response.text().trim();

    return res.status(200).json({
      reply:
        reply ||
        (mode === 'scenario'
          ? 'כן, בטח. על מה רצית לדבר?'
          : 'אפשר לנסות משפט קצר ופשוט, למשל: "אפשר להצטרף?"'),
    });
  } catch (error) {
    console.error('Gemini chat error', {
      mode,
      scenarioId,
      error: toSafeErrorLog(error),
    });
    return res.status(500).json({ error: 'AI helper failed.' });
  }
}
