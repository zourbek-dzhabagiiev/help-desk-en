export type StepId = 'category' | 'place' | 'description' | 'urgency';

export interface Step {
  id: StepId;
  title: string;
}

const STEPS: readonly Step[] = [
  { id: 'category', title: 'What happened?' },
  { id: 'place', title: 'Where?' },
  { id: 'description', title: 'Describe the problem' },
  { id: 'urgency', title: 'How urgent is it?' },
];

/* Only the administrator sets urgency; others don’t see the last step */
export const stepsFor = (withUrgency: boolean): readonly Step[] =>
  withUrgency ? STEPS : STEPS.filter(s => s.id !== 'urgency');
