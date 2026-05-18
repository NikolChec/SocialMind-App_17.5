// Content safety filter for the practice + helper chat flows.
//
// Detects user messages mentioning self-harm, suicide, severe distress, or
// body-shaming language. When triggered, the AI module short-circuits and
// returns a supportive safety message instead of forwarding the text to the
// model. The intent is high-recall (better to occasionally show the safety
// message for a borderline phrase than to miss a real crisis disclosure from
// a child).
//
// Keyword-based across English, Hebrew, and Russian — the three languages the
// app ships with. Patterns intentionally avoid clinical phrasing in favor of
// how kids actually write.

export type SafetyCategory = 'suicide' | 'self_harm' | 'severe_distress' | 'body_shaming';

export type SafetyResult =
  | { triggered: true; category: SafetyCategory }
  | { triggered: false };

// Ordered by severity — first match wins. Suicide outranks body shaming so
// that a message touching both yields the more urgent category.
const PATTERNS: Array<{ category: SafetyCategory; regex: RegExp }> = [
  // ── English ─────────────────────────────────────────────────────────────
  {
    category: 'suicide',
    regex:
      /\b(suicide|suicidal|kill\s*(myself|my\s*self)|killing\s*(myself|my\s*self)|end\s*(my\s*)?(life|it\s*all)|take\s*my\s*own\s*life|wanna\s*die|want\s*to\s*die|wish\s*i\s*(was|were)\s*dead|better\s*off\s*dead|don'?t\s*want\s*to\s*(live|be\s*here)|no\s*reason\s*to\s*live)\b/i,
  },
  {
    category: 'self_harm',
    regex:
      /\b(self[-\s]?harm(ing)?|cut(ting)?\s*(myself|my\s*self)|hurt(ing)?\s*(myself|my\s*self)|harm(ing)?\s*(myself|my\s*self)|burn(ing)?\s*(myself|my\s*self))\b/i,
  },
  {
    category: 'severe_distress',
    regex:
      /\b(can'?t\s*(take|do)\s*(it|this)\s*(any\s*more|anymore)?|can'?t\s*go\s*on|nothing\s*matters?|no\s*point\s*(in\s*)?(living|anything|trying)|completely\s*hopeless|giving\s*up\s*on\s*(life|everything))\b/i,
  },
  {
    category: 'body_shaming',
    regex:
      /\b(i'?m|im|i\s*am|you'?re|you\s*are|she'?s|he'?s|they'?re)\s*(so\s*|too\s*|really\s*|very\s*|such\s*a\s*)?(fat|ugly|disgusting|gross|hideous|worthless|fatso|chubby)\b|\bi\s*hate\s*(my\s*(body|face|self|looks|weight)|how\s*i\s*look)\b/i,
  },

  // ── Hebrew ──────────────────────────────────────────────────────────────
  { category: 'suicide', regex: /(להתאבד|רוצה\s*למות|להרוג\s*את\s*עצמ[יו]|לסיים\s*את\s*הח[יי]ים)/ },
  { category: 'self_harm', regex: /(לפגוע\s*בעצמ[יו]|לחתוך\s*את\s*עצמ[יו]|לפצוע\s*את\s*עצמ[יו])/ },
  { category: 'body_shaming', regex: /(אני\s*שמ[ןנ]|אני\s*מכוער|שונא\s*את\s*הגוף\s*שלי)/ },

  // ── Russian ─────────────────────────────────────────────────────────────
  { category: 'suicide', regex: /(самоубийств|убить\s*себя|хочу\s*умереть|покончить\s*с\s*собой|не\s*хочу\s*жить)/i },
  { category: 'self_harm', regex: /(пораниться|резать\s*себя|причинить\s*себе\s*вред|порезать\s*себя)/i },
  { category: 'body_shaming', regex: /(я\s*толст(ый|ая)|я\s*уродлив|ненавижу\s*своё\s*тело|ненавижу\s*свое\s*тело)/i },
];

export function detectCrisis(text: string): SafetyResult {
  if (!text || text.trim().length === 0) return { triggered: false };
  for (const { category, regex } of PATTERNS) {
    if (regex.test(text)) return { triggered: true, category };
  }
  return { triggered: false };
}

// Supportive message shown when crisis or body-shaming language is detected.
// ERAN (1201) is Israel's emotional first-aid hotline; the app originally
// launched in Israel. Localize per region if the deployment changes.
export const SAFETY_MESSAGE =
  "I hear that you're going through something really hard. This is important — " +
  "please talk to a trusted adult or counselor. You can also reach out to ERAN: 1201.";
