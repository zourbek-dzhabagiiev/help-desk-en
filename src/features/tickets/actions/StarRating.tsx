import { Icon } from '@/components/Icon';

const STARS = [1, 2, 3, 4, 5];

interface StarRatingProps {
  value: number;
  onChange: (value: number) => void;
}

/* Оценка от 1 до 5: набор радиокнопок, стили показывают закрашенные звёзды */
export function StarRating({ value, onChange }: StarRatingProps) {
  return (
    <fieldset>
      <legend className="flabel">Как исполнитель справился?</legend>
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
            <span className="sr-only">{i} из 5</span>
            <Icon name="star" />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
