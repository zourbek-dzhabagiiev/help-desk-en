import { PICKABLE_ROLES, ROLES, type PickableRole } from '@/domain/constants/roles';

interface RolePickerProps {
  value: PickableRole;
  onChange: (role: PickableRole) => void;
}

export function RolePicker({ value, onChange }: RolePickerProps) {
  return (
    <fieldset style={{ display: 'grid', gap: 8 }}>
      <legend className="flabel">Роль</legend>
      {PICKABLE_ROLES.map(role => (
        <label key={role} className="check">
          <input
            type="radio"
            name="role"
            value={role}
            checked={role === value}
            onChange={() => onChange(role)}
          />
          {ROLES[role]}
        </label>
      ))}
    </fieldset>
  );
}
