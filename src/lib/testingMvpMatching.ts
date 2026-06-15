export function matchTestingScenario(answers: Record<string, string | number>): string {
  const goal = answers['growth_goal'];
  if (goal === 'continue_conversation') return 'continue_conversation_short_answer';
  if (goal === 'join_group') return 'join_group_classroom';
  return 'start_conversation_hallway';
}
