import { Icon } from '@/shared/ui';

const STARS = [1, 2, 3, 4, 5];

interface StarRatingProps {
  value: number;
  onChange: (value: number) => void;
}

/* A rating from 1 to 5: a set of radio buttons, styles show filled stars */
export function StarRating({ value, onChange }: StarRatingProps) {
  return (
    <fieldset>
      <legend className="flabel">How did the technician do?</legend>
      <div className="stars">
        {STARS.map(i => (
          <label key={i}>
            <input
              type="radio"
              name="rating"
              value={i}
              checked={value === i}
              onChange={() => onChange(i)}
            />
            <span className="sr-only">{i} out of 5</span>
            <Icon name="star" />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
