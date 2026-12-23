export const ROLES = {
  employee: 'Requester',
  executor: 'Technician',
  dispatcher: 'Dispatcher',
  manager: 'Manager',
  admin: 'Administrator',
  guest: 'Guest',
} as const;

export type Role = keyof typeof ROLES;

export const ADMIN_ROLES = ['admin', 'dispatcher', 'manager'] as const satisfies readonly Role[];
export const STAFF_ROLES = ['executor', ...ADMIN_ROLES] as const satisfies readonly Role[];
export const MANAGED_ROLES = ['employee', ...STAFF_ROLES] as const satisfies readonly Role[];
export const PICKABLE_ROLES = ['employee', 'executor', 'admin'] as const satisfies readonly Role[];

export type AdminRole = (typeof ADMIN_ROLES)[number];
export type StaffRole = (typeof STAFF_ROLES)[number];
export type ManagedRole = (typeof MANAGED_ROLES)[number];
export type PickableRole = (typeof PICKABLE_ROLES)[number];

export const USER_STATUSES = ['active', 'pending_approval', 'blocked'] as const;
export type UserStatus = (typeof USER_STATUSES)[number];
