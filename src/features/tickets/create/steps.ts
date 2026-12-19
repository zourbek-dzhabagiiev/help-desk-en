export type StepId = 'category' | 'place' | 'description' | 'urgency';

export interface Step {
  id: StepId;
  title: string;
}

const STEPS: readonly Step[] = [
  { id: 'category', title: 'Что случилось?' },
  { id: 'place', title: 'Где?' },
  { id: 'description', title: 'Опишите проблему' },
  { id: 'urgency', title: 'Насколько срочно?' },
];

/* Срочность задаёт только администратор; остальным последний шаг не показывается */
export const stepsFor = (withUrgency: boolean): readonly Step[] =>
  withUrgency ? STEPS : STEPS.filter(s => s.id !== 'urgency');
