// Fixed scripted character messages per language and scenario.
// Index 0 is shown immediately; subsequent messages appear after each student reply.

const SCRIPTS: Record<string, Record<string, string[]>> = {
  he: {
    start_conversation_hallway: [
      'היי… כן?',
      'אני פשוט מחכה שהשיעור יתחיל.',
      'כן, גם אני בכיתה הזאת.',
      'האמת שלא ממש הבנתי מה היה צריך להכין לשיעור.',
      'נראה לי שהייתה משימה קצרה, אבל אני לא בטוח/ה.',
      'אתה/את גם בשיעור הזה?',
      'בדרך כלל אני מגיע/ה לפה קצת לפני הזמן.',
      'לפעמים ההפסקות פה מרגישות ממש קצרות.',
      'נחמד שיש עם מי לדבר לפני השיעור.',
      'טוב, נראה לי שעוד רגע נכנסים לכיתה.',
    ],
    continue_conversation_short_answer: [
      'כן, היה בסדר.',
      'לא יודע/ת, לא עשיתי משהו מיוחד.',
      'בעיקר הייתי בבית.',
      'האמת שאני קצת עייף/ה היום.',
      'אולי בגלל שהיה לי הרבה שיעורים.',
      'מה איתך?',
      'לפעמים קשה לי לחשוב מה להגיד בשיחה.',
      'אבל זה דווקא נחמד שמישהו ממשיך לדבר.',
      'אולי בהפסקה אני אהיה ליד הכיתה.',
      'טוב, היה נחמד לדבר רגע.',
    ],
    join_group_classroom: [
      'אנחנו מדברים על העבודה בכיתה.',
      'כן, אפשר להצטרף.',
      'אנחנו בדיוק מנסים להבין מה צריך לעשות.',
      'כל אחד לוקח חלק קטן מהמשימה.',
      'עוד לא החלטנו מי עושה מה.',
      'רוצה לקחת חלק אחד?',
      'אפשר גם פשוט לשבת איתנו רגע.',
      'נראה לי שכדאי שנתחיל מהשאלה הראשונה.',
      'אם יש לך רעיון, תגיד/י.',
      'יופי, אז בואו נתקדם עם זה.',
    ],
  },

  en: {
    start_conversation_hallway: [
      'Hey… yeah?',
      "I'm just waiting for class to start.",
      "Yeah, I'm in this class too.",
      "Honestly, I didn't really understand what we were supposed to prepare.",
      "I think there was a short assignment, but I'm not sure.",
      'Are you in this class too?',
      'I usually get here a little early.',
      'Sometimes the breaks here feel really short.',
      "It's nice to have someone to talk to before class.",
      "Okay, I think we're about to go in.",
    ],
    continue_conversation_short_answer: [
      'Yeah, it was fine.',
      "I don't know, I didn't do anything special.",
      'I was mostly at home.',
      "Honestly, I'm a little tired today.",
      'Maybe because I had a lot of classes.',
      'What about you?',
      "Sometimes it's hard for me to think of what to say in a conversation.",
      "But it's actually nice when someone keeps talking.",
      "Maybe I'll be near the classroom during the break.",
      'Well, it was nice to chat for a bit.',
    ],
    join_group_classroom: [
      "We're talking about the class assignment.",
      'Yeah, you can join.',
      "We're just trying to figure out what we need to do.",
      'Everyone is taking a small part of the task.',
      "We haven't decided yet who does what.",
      'Do you want to take one part?',
      'You can also just sit with us for a bit.',
      'I think we should start with the first question.',
      'If you have an idea, say it.',
      "Great, so let's move forward with that.",
    ],
  },
};

export function getScenarioScript(lang: string, scenarioId: string): string[] {
  return SCRIPTS[lang]?.[scenarioId] ?? SCRIPTS['he'][scenarioId] ?? [];
}
