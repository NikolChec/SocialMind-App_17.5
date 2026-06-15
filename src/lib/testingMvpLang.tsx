import { createContext, useContext, useState, type ReactNode } from 'react';

export type MvpLang = 'he' | 'en';
const STORAGE_KEY = 'socialmind.testingMvp.lang';

function readLang(): MvpLang {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    if (v === 'en' || v === 'he') return v;
  } catch {}
  return 'he';
}

// ── Translation object shape ──────────────────────────────────────────────────

const TRANSLATIONS = {
  he: {
    dir: 'rtl' as const,

    // Intro
    intro: {
      title: 'ברוכים הבאים ל־SocialMind',
      body1: 'נענה על כמה שאלות קצרות כדי להתאים לך סיטואציה לתרגול.',
      body2: 'אין תשובות נכונות או לא נכונות.',
      body3: 'המטרה היא להבין מה יכול להיות הכי רלוונטי עבורך לתרגל היום.',
      startBtn: 'מתחילים',
    },

    // Onboarding UI
    onboarding: {
      hint: 'נענה על כמה שאלות קצרות כדי להתאים לך סיטואציה לתרגול. אין תשובות נכונות או לא נכונות.',
      back: 'חזרה',
      continueBtn: 'המשך',
      finalBtn: 'מצא לי סיטואציה לתרגול',
      questions: {
        general_social_confidence: {
          text: 'כמה בטוח/ה את/ה מרגיש/ה בדרך כלל בסיטואציות חברתיות בבית הספר?',
          scaleLabels: { 1: 'בכלל לא בטוח/ה', 2: 'קצת בטוח/ה', 3: 'באמצע', 4: 'די בטוח/ה', 5: 'מאוד בטוח/ה' },
        },
        social_participation_style: {
          text: 'כשיש סיטואציה חברתית בבית הספר, מה בדרך כלל הכי דומה לך?',
          options: {
            initiates_easily: 'אני בדרך כלל מתחיל/ה לדבר די בקלות',
            joins_if_others_start: 'אני מצטרף/ת אם מישהו אחר מתחיל',
            observes_first: 'אני מחכה לראות מה אחרים עושים לפני שאני מדבר/ת',
            participates_quietly: 'אני מעדיף/ה להשתתף בלי לדבר הרבה',
          },
        },
        growth_goal: {
          text: 'באיזה מצב הכי היית רוצה להרגיש יותר בטוח/ה?',
          options: {
            start_conversation: 'להתחיל שיחה עם מישהו',
            continue_conversation: 'להמשיך שיחה אחרי שהיא התחילה',
            join_group: 'להצטרף לקבוצה או פעילות',
            not_sure: 'לא בטוח/ה',
          },
        },
        conversation_repair_style: {
          text: 'אם שיחה לא זורמת כמו שציפית, מה בדרך כלל את/ה עושה?',
          options: {
            ask_another_question: 'מנסה לשאול עוד שאלה',
            wait_for_other: 'מחכה שהצד השני ימשיך',
            change_topic: 'מחליף/ה נושא',
            end_conversation: 'בדרך כלל מסיים/ת את השיחה',
          },
        },
        group_entry_awareness: {
          text: 'כשאת/ה רוצה להצטרף לקבוצה, מה הכי חשוב לך לדעת קודם?',
          options: {
            if_there_is_room: 'אם יש מקום להצטרף',
            what_they_are_doing: 'על מה הם מדברים או מה הם עושים',
            if_someone_seems_open: 'אם מישהו בקבוצה נראה פתוח לזה',
            not_sure_how_to_check: 'אני לא תמיד יודע/ת איך לבדוק',
          },
        },
        feedback_preference: {
          text: 'איזה סוג משוב הכי יעזור לך אחרי התרגול?',
          options: {
            positive_only: 'שיגידו לי משהו שעשיתי טוב',
            short_tip: 'שיתנו לי טיפ קצר לפעם הבאה',
            example_sentence: 'שיראו לי דוגמה למה אפשר להגיד',
            positive_and_tip: 'גם משהו טוב וגם טיפ קצר',
          },
        },
      },
    },

    // Scenario screen
    scenario: {
      dontKnow: 'לא יודע/ת מה לכתוב',
      inputPlaceholder: 'כתוב/י תגובה...',
      sendBtn: 'שליחה',
      finishBtn: 'סיום תרגול',
      conversationEnded: 'סיום השיחה',
      dontKnowSuggestions: {
        start_conversation_hallway: 'אפשר להתחיל במשהו קטן, כמו: "היי, איזה שיעור יש עכשיו?"',
        continue_conversation_short_answer: 'אפשר לנסות לשאול שאלה קצרה, כמו: "מה היה הכי סבבה?"',
        join_group_classroom: 'אפשר לפנות בעדינות, כמו: "אפשר להצטרף אליכם?"',
      } as Record<string, string>,
    },

    // Feedback screen
    feedback: {
      continueBtn: 'המשך לשאלון סיכום',
      scenarios: {
        start_conversation_hallway: {
          title: 'כל הכבוד על הניסיון',
          body: 'ניסית לפתוח שיחה, וזה בדיוק הצעד הראשון בתרגול הזה. טיפ קטן: משפט קצר וברור יכול להספיק כדי להתחיל.',
        },
        continue_conversation_short_answer: {
          title: 'כל הכבוד על הניסיון',
          body: 'ניסית למצוא דרך להמשיך את השיחה, וזה חלק חשוב בתקשורת יומיומית. טיפ קטן: שאלה קצרה יכולה לעזור לשיחה להמשיך.',
        },
        join_group_classroom: {
          title: 'כל הכבוד על הניסיון',
          body: 'ניסית לפנות בצורה נעימה לקבוצה, וזה צעד חשוב בהצטרפות לסיטואציה חברתית. טיפ קטן: אפשר להתחיל בשאלה פשוטה כמו אם אפשר להצטרף.',
        },
      } as Record<string, { title: string; body: string }>,
      fallback: {
        title: 'תודה שניסית',
        body: 'גם עצירה לחשוב על מה אפשר להגיד היא חלק מהתרגול. בפעם הבאה אפשר להתחיל ממשפט קטן ופשוט.',
      },
    },

    // Summary questionnaire
    summary: {
      continueBtn: 'המשך',
      finalBtn: 'סיום התרגול',
      questions: {
        confidence_after: {
          text: 'כמה בטוח/ה את/ה מרגיש/ה עכשיו בסיטואציה הזאת?',
          scaleLabels: { 1: 'בכלל לא בטוח/ה', 2: 'קצת בטוח/ה', 3: 'באמצע', 4: 'די בטוח/ה', 5: 'מאוד בטוח/ה' },
        },
        scenario_clarity: {
          text: 'עד כמה התרגול היה ברור?',
          scaleLabels: { 1: 'בכלל לא ברור', 2: 'קצת ברור', 3: 'באמצע', 4: 'די ברור', 5: 'מאוד ברור' },
        },
        scenario_relevance: {
          text: 'עד כמה הסיטואציה הרגישה קשורה לחיים בבית הספר?',
          scaleLabels: { 1: 'בכלל לא קשורה', 2: 'קצת קשורה', 3: 'באמצע', 4: 'די קשורה', 5: 'מאוד קשורה' },
        },
        wants_more_practice: {
          text: 'האם היית רוצה לנסות עוד תרגול כזה?',
          options: { yes: 'כן', maybe: 'אולי', no: 'לא' },
        },
        next_preferred_practice: {
          text: 'איזה תרגול היית רוצה בפעם הבאה?',
          options: {
            start_conversation: 'להתחיל שיחה',
            continue_conversation: 'להמשיך שיחה',
            join_group: 'להצטרף לקבוצה',
            something_else: 'משהו אחר',
          },
        },
      },
    },

    // Thanks screen
    thanks: {
      title: 'תודה שהשתתפת!',
      body1: 'סיימת את התרגול הקצר.',
      body2: 'התשובות שלך עוזרות לנו להבין איך לשפר את SocialMind.',
      body3: 'אפשר לסגור את המסך או לחזור למסך הבית.',
      homeBtn: 'חזרה למסך הבית',
    },
  },

  en: {
    dir: 'ltr' as const,

    intro: {
      title: 'Welcome to SocialMind',
      body1: "We'll answer a few short questions to find the right social situation for you to practice.",
      body2: 'There are no right or wrong answers.',
      body3: 'The goal is to understand what might be most relevant for you to practice today.',
      startBtn: "Let's go",
    },

    onboarding: {
      hint: "We'll answer a few short questions to find the right practice for you. There are no right or wrong answers.",
      back: 'Back',
      continueBtn: 'Continue',
      finalBtn: 'Find me a practice situation',
      questions: {
        general_social_confidence: {
          text: 'How confident do you generally feel in social situations at school?',
          scaleLabels: { 1: 'Not at all confident', 2: 'A little confident', 3: 'In between', 4: 'Quite confident', 5: 'Very confident' },
        },
        social_participation_style: {
          text: 'When there is a social situation at school, what usually feels most like you?',
          options: {
            initiates_easily: 'I usually start talking pretty easily',
            joins_if_others_start: 'I join in if someone else starts',
            observes_first: 'I wait to see what others do before I speak',
            participates_quietly: 'I prefer to participate without talking much',
          },
        },
        growth_goal: {
          text: 'In which situation would you most like to feel more confident?',
          options: {
            start_conversation: 'Starting a conversation with someone',
            continue_conversation: 'Continuing a conversation once it has started',
            join_group: 'Joining a group or activity',
            not_sure: 'Not sure',
          },
        },
        conversation_repair_style: {
          text: "If a conversation isn't flowing as you expected, what do you usually do?",
          options: {
            ask_another_question: 'Try to ask another question',
            wait_for_other: 'Wait for the other person to continue',
            change_topic: 'Change the subject',
            end_conversation: 'Usually end the conversation',
          },
        },
        group_entry_awareness: {
          text: 'When you want to join a group, what is most important for you to know first?',
          options: {
            if_there_is_room: 'Whether there is room to join',
            what_they_are_doing: 'What they are talking about or doing',
            if_someone_seems_open: 'Whether someone in the group seems open to it',
            not_sure_how_to_check: "I'm not always sure how to check",
          },
        },
        feedback_preference: {
          text: 'What kind of feedback would help you most after practicing?',
          options: {
            positive_only: 'Tell me something I did well',
            short_tip: 'Give me a short tip for next time',
            example_sentence: 'Show me an example of what I could say',
            positive_and_tip: 'Both something good and a short tip',
          },
        },
      },
    },

    scenario: {
      dontKnow: "I don't know what to write",
      inputPlaceholder: 'Type your response...',
      sendBtn: 'Send',
      finishBtn: 'Finish practice',
      conversationEnded: 'Conversation ended',
      dontKnowSuggestions: {
        start_conversation_hallway: 'You can start with something small, like: "Hey, which class is next?"',
        continue_conversation_short_answer: 'You can try asking a short question, like: "What was the best part?"',
        join_group_classroom: 'You can approach gently, like: "Can I join you?"',
      } as Record<string, string>,
    },

    feedback: {
      continueBtn: 'Continue to summary',
      scenarios: {
        start_conversation_hallway: {
          title: 'Great effort',
          body: "You tried to start a conversation — that's exactly the first step in this practice. Small tip: a short, clear sentence is often enough to get started.",
        },
        continue_conversation_short_answer: {
          title: 'Great effort',
          body: "You tried to find a way to keep the conversation going — that's an important part of everyday communication. Small tip: a short question can help a conversation continue.",
        },
        join_group_classroom: {
          title: 'Great effort',
          body: "You tried to approach the group in a friendly way — that's an important step in joining a social situation. Small tip: you can start with a simple question, like asking if you can join.",
        },
      } as Record<string, { title: string; body: string }>,
      fallback: {
        title: 'Thank you for trying',
        body: 'Even stopping to think about what you could say is part of the practice. Next time, you can start with one short, simple sentence.',
      },
    },

    summary: {
      continueBtn: 'Continue',
      finalBtn: 'Finish practice',
      questions: {
        confidence_after: {
          text: 'How confident do you feel now in this type of situation?',
          scaleLabels: { 1: 'Not at all confident', 2: 'A little confident', 3: 'In between', 4: 'Quite confident', 5: 'Very confident' },
        },
        scenario_clarity: {
          text: 'How clear was the practice for you?',
          scaleLabels: { 1: 'Not at all clear', 2: 'A little clear', 3: 'In between', 4: 'Quite clear', 5: 'Very clear' },
        },
        scenario_relevance: {
          text: 'How relevant did the situation feel to real school life?',
          scaleLabels: { 1: 'Not related at all', 2: 'A little related', 3: 'In between', 4: 'Quite related', 5: 'Very related' },
        },
        wants_more_practice: {
          text: 'Would you like to try another practice like this?',
          options: { yes: 'Yes', maybe: 'Maybe', no: 'No' },
        },
        next_preferred_practice: {
          text: 'What practice would you prefer next time?',
          options: {
            start_conversation: 'Starting a conversation',
            continue_conversation: 'Continuing a conversation',
            join_group: 'Joining a group',
            something_else: 'Something else',
          },
        },
      },
    },

    thanks: {
      title: 'Thank you for participating!',
      body1: "You've completed the short practice.",
      body2: 'Your answers help us improve SocialMind.',
      body3: 'You can close the screen or return to the home screen.',
      homeBtn: 'Return to home',
    },
  },
} as const;

export type MvpTranslations = typeof TRANSLATIONS['he'];

// ── Context ───────────────────────────────────────────────────────────────────

interface MvpLangCtx {
  lang: MvpLang;
  setLang: (l: MvpLang) => void;
  tr: MvpTranslations;
  dir: 'rtl' | 'ltr';
}

const Ctx = createContext<MvpLangCtx | null>(null);

export function TestingMvpLangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<MvpLang>(readLang);

  function setLang(l: MvpLang) {
    setLangState(l);
    try { localStorage.setItem(STORAGE_KEY, l); } catch {}
  }

  const tr = TRANSLATIONS[lang] as MvpTranslations;
  const dir = tr.dir;

  return <Ctx.Provider value={{ lang, setLang, tr, dir }}>{children}</Ctx.Provider>;
}

export function useTestingMvpLang(): MvpLangCtx {
  const v = useContext(Ctx);
  if (!v) throw new Error('useTestingMvpLang outside TestingMvpLangProvider');
  return v;
}
