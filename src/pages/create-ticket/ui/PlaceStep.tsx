import { Field } from '@/shared/ui/Field';
import { Segmented, type SegmentOption } from '@/shared/ui/Segmented';
import { BUILDINGS, ZONES, type Building } from '@/shared/config/campus';
import type { Location } from '@/entities/ticket/model/ticket';
import type { NewDraft } from '../model/draft';
import { effectiveFloor, floorsOf, roomsOf } from '../model/place';
import type { FormErrors } from '../model/validate';

const BUILDING_OPTIONS: SegmentOption<Building>[] = (
  Object.entries(BUILDINGS) as [Building, string][]
).map(([value, label]) => ({ value, label }));

interface PlaceStepProps {
  draft: NewDraft;
  locations: readonly Location[];
  errors: FormErrors;
  onChange: (patch: Partial<NewDraft>) => void;
}

function FloorField({ draft, locations, onChange }: Omit<PlaceStepProps, 'errors'>) {
  return (
    <Field label="Этаж" className="qfloor">
      {c => (
        <select
          {...c}
          className="inp"
          value={effectiveFloor(draft, locations) ?? ''}
          onChange={e => onChange({ f: Number(e.target.value), loc: null })}
        >
          {floorsOf(locations, draft.b).map(f => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}

function RoomField({ draft, locations, errors, onChange }: PlaceStepProps) {
  const rooms = roomsOf(locations, draft.b, effectiveFloor(draft, locations));
  const known = rooms.some(r => r.id === draft.loc);
  return (
    <Field label="Помещение" className="qroom" error={errors.location}>
      {c => (
        <select
          {...c}
          data-field="location"
          className="inp"
          value={known ? (draft.loc ?? '') : ''}
          onChange={e => onChange({ loc: Number(e.target.value) || null })}
        >
          <option value="">Выберите помещение</option>
          {rooms.map(l => (
            <option key={l.id} value={l.id}>
              {l.name} · {ZONES[l.zone].l}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}

export function PlaceStep(props: PlaceStepProps) {
  const { draft, errors, onChange } = props;
  return (
    <>
      <div className="qplace">
        <div className="field">
          <span className="flabel">Корпус</span>
          <Segmented
            name="b"
            label="Корпус"
            options={BUILDING_OPTIONS}
            value={draft.b}
            flip="seg-new-b"
            onChange={b => onChange({ b, f: null, loc: null })}
          />
        </div>
        <FloorField {...props} />
        <RoomField {...props} />
      </div>
      <Field label="Уточнение места — по желанию" error={errors.detail}>
        {c => (
          <input
            {...c}
            data-field="detail"
            className="inp"
            maxLength={200}
            value={draft.detail}
            placeholder="Например: стол у окна, вторая кабинка"
            onChange={e => onChange({ detail: e.target.value })}
          />
        )}
      </Field>
    </>
  );
}
