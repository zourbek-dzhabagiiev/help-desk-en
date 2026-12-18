export const ADMIN_ROLES = ['admin', 'dispatcher', 'manager'];
export const STAFF_ROLES = ['executor', ...ADMIN_ROLES];
export const MANAGED_ROLES = ['employee', ...STAFF_ROLES];
export const PICKABLE_ROLES = ['employee', 'executor', 'admin'];
