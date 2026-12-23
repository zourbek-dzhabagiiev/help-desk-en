import { useId, useState } from 'react';
import { ConsentText } from './ConsentText';

export function ConsentField({ error }: { error: string | undefined }) {
  const [open, setOpen] = useState(false);
  const bodyId = useId();
  const errorId = useId();
  return (
    <div className="field">
      <label className="check">
        <input
          type="checkbox"
          name="consent"
          required
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
        />
        <span>I consent to the processing of my personal data.</span>
      </label>
      <button
        type="button"
        className="linkbtn"
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={() => setOpen(prev => !prev)}
      >
        Consent text
      </button>
      {open ? <ConsentText id={bodyId} /> : null}
      {error ? (
        <p className="err" id={errorId}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
