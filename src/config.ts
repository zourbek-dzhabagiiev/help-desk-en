import { pickApiBase } from '@/api/base-url';

export { API_KEY, AUTH_KEY } from '@/api/base-url';

export const API_BASE = pickApiBase(location, localStorage);
