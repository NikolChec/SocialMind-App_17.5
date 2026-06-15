export interface ScaleQuestion {
  id: string;
  text: string;
  type: 'scale';
  scale: { min: number; max: number };
  scaleLabels: Record<number, string>;
}

export interface SingleChoiceQuestion {
  id: string;
  text: string;
  type: 'single_choice';
  options: { value: string; label: string }[];
}

export type TestingMvpQuestion = ScaleQuestion | SingleChoiceQuestion;

export const testingMvpOnboardingQuestions: TestingMvpQuestion[] = [
  {
    id: 'general_social_confidence',
    text: 'כמה בטוח/ה את/ה מרגיש/ה בדרך כלל בסיטואציות חברתיות בבית הספר?',
    type: 'scale',
    scale: { min: 1, max: 5 },
    scaleLabels: {
      1: 'בכלל לא בטוח/ה',
      2: 'קצת בטוח/ה',
      3: 'באמצע',
      4: 'די בטוח/ה',
      5: 'מאוד בטוח/ה',
    },
  },
  {
    id: 'social_participation_style',
    text: 'כשיש סיטואציה חברתית בבית הספר, מה בדרך כלל הכי דומה לך?',
    type: 'single_choice',
    options: [
      { value: 'initiates_easily', label: 'אני בדרך כלל מתחיל/ה לדבר די בקלות' },
      { value: 'joins_if_others_start', label: 'אני מצטרף/ת אם מישהו אחר מתחיל' },
      { value: 'observes_first', label: 'אני מחכה לראות מה אחרים עושים לפני שאני מדבר/ת' },
      { value: 'participates_quietly', label: 'אני מעדיף/ה להשתתף בלי לדבר הרבה' },
    ],
  },
  {
    id: 'growth_goal',
    text: 'באיזה מצב הכי היית רוצה להרגיש יותר בטוח/ה?',
    type: 'single_choice',
    options: [
      { value: 'start_conversation', label: 'להתחיל שיחה עם מישהו' },
      { value: 'continue_conversation', label: 'להמשיך שיחה אחרי שהיא התחילה' },
      { value: 'join_group', label: 'להצטרף לקבוצה או פעילות' },
      { value: 'not_sure', label: 'לא בטוח/ה' },
    ],
  },
  {
    id: 'conversation_repair_style',
    text: 'אם שיחה לא זורמת כמו שציפית, מה בדרך כלל את/ה עושה?',
    type: 'single_choice',
    options: [
      { value: 'ask_another_question', label: 'מנסה לשאול עוד שאלה' },
      { value: 'wait_for_other', label: 'מחכה שהצד השני ימשיך' },
      { value: 'change_topic', label: 'מחליף/ה נושא' },
      { value: 'end_conversation', label: 'בדרך כלל מסיים/ת את השיחה' },
    ],
  },
  {
    id: 'group_entry_awareness',
    text: 'כשאת/ה רוצה להצטרף לקבוצה, מה הכי חשוב לך לדעת קודם?',
    type: 'single_choice',
    options: [
      { value: 'if_there_is_room', label: 'אם יש מקום להצטרף' },
      { value: 'what_they_are_doing', label: 'על מה הם מדברים או מה הם עושים' },
      { value: 'if_someone_seems_open', label: 'אם מישהו בקבוצה נראה פתוח לזה' },
      { value: 'not_sure_how_to_check', label: 'אני לא תמיד יודע/ת איך לבדוק' },
    ],
  },
  {
    id: 'feedback_preference',
    text: 'איזה סוג משוב הכי יעזור לך אחרי התרגול?',
    type: 'single_choice',
    options: [
      { value: 'positive_only', label: 'שיגידו לי משהו שעשיתי טוב' },
      { value: 'short_tip', label: 'שיתנו לי טיפ קצר לפעם הבאה' },
      { value: 'example_sentence', label: 'שיראו לי דוגמה למה אפשר להגיד' },
      { value: 'positive_and_tip', label: 'גם משהו טוב וגם טיפ קצר' },
    ],
  },
];
