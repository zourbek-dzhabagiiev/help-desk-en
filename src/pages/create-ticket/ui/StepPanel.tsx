import { useId, type ReactNode } from 'react';

interface StepPanelProps {
  number: number;
  title: string;
  children: ReactNode;
}

/* One form step: the number, the question and the fields below it */
export function StepPanel({ number, title, children }: StepPanelProps) {
  const id = useId();
  return (
    <section className="panel pad" aria-labelledby={id}>
      <fieldset className="qset">
        <legend id={id} className="qhead">
          <span className="qnum" aria-hidden="true">
            {number}
          </span>
          {title}
        </legend>
        {children}
      </fieldset>
    </section>
  );
}
