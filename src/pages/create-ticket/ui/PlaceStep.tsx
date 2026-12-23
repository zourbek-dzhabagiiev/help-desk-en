import { Field, Segmented, type SegmentOption } from '@/shared/ui';
import { BUILDINGS, ZONES, type Building } from '@/shared/config';
import type { Location } from '@/entities/ticket';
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
    <Field label="Floor" className="qfloor">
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
    <Field label="Room" className="qroom" error={errors.location}>
      {c => (
        <select
          {...c}
          data-field="location"
          className="inp"
          value={known ? (draft.loc ?? '') : ''}
          onChange={e => onChange({ loc: Number(e.target.value) || null })}
        >
          <option value="">Select a room</option>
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
          <span className="flabel">Building</span>
          <Segmented
            name="b"
            label="Building"
            options={BUILDING_OPTIONS}
            value={draft.b}
            flip="seg-new-b"
            onChange={b => onChange({ b, f: null, loc: null })}
          />
        </div>
        <FloorField {...props} />
        <RoomField {...props} />
      </div>
      <Field label="Location details (optional)" error={errors.detail}>
        {c => (
          <input
            {...c}
            data-field="detail"
            className="inp"
            maxLength={200}
            value={draft.detail}
            placeholder="For example: the desk by the window, the second booth"
            onChange={e => onChange({ detail: e.target.value })}
          />
        )}
      </Field>
    </>
  );
}
