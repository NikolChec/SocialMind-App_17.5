export interface TestingMvpScenario {
  id: string;
  title: string;
  mainSkill: string;
  description: string;
  question: string;
  imageSrc: string;
  imageAlt: string;
  dontKnowSuggestion: string;
}

export const testingMvpScenarios: TestingMvpScenario[] = [
  {
    id: 'start_conversation_hallway',
    title: 'להתחיל שיחה',
    mainSkill: 'יוזמה חברתית',
    description:
      'את/ה עומד/ת ליד הכיתה בזמן ההפסקה. לידך עומד/ת תלמיד/ה מהשכבה. יש רגע שקט, ונראה שאפשר להגיד משהו קטן כדי להתחיל שיחה.',
    question: 'מה היית אומר/ת?',
    imageSrc: '/testing-mvp/scenarios/start_conversation_hallway.png',
    imageAlt: 'איור של שני תלמידים עומדים ליד כיתה במסדרון בית ספר באווירה רגועה',
    dontKnowSuggestion: 'אפשר להתחיל במשהו קטן, כמו: "היי, איזה שיעור יש עכשיו?"',
  },
  {
    id: 'continue_conversation_short_answer',
    title: 'להמשיך שיחה',
    mainSkill: 'הקשבה פעילה ותגובה מותאמת',
    description:
      'התחלת שיחה עם תלמיד/ה מהכיתה. הוא/היא עונה בקצרה: "כן… היה סבבה." עכשיו יש רגע שבו אפשר להמשיך את השיחה.',
    question: 'מה היית אומר/ת עכשיו?',
    imageSrc: '/testing-mvp/scenarios/continue_conversation_short_answer.png',
    imageAlt: 'איור של שני תלמידים בשיחה רגועה ליד כיתה או במסדרון',
    dontKnowSuggestion: 'אפשר לנסות לשאול שאלה קצרה, כמו: "מה היה הכי סבבה?"',
  },
  {
    id: 'join_group_classroom',
    title: 'להצטרף לקבוצה',
    mainSkill: 'קריאת סיטואציה חברתית ויוזמה להשתלבות',
    description:
      'בכיתה יש שני תלמידים שעובדים יחד על משימה. את/ה רוצה להצטרף אליהם בצורה נעימה, ונראה שיש רגע שאפשר לפנות אליהם.',
    question: 'מה היית אומר/ת?',
    imageSrc: '/testing-mvp/scenarios/join_group_classroom.png',
    imageAlt: 'איור של קבוצה קטנה של תלמידים עובדים יחד בכיתה ויש תלמיד נוסף שרוצה להצטרף',
    dontKnowSuggestion: 'אפשר לפנות בעדינות, כמו: "אפשר להצטרף אליכם?"',
  },
];
