import { DEMO_BASE, pickApiBase } from '@/api/base-url';

export { API_KEY, AUTH_KEY } from '@/api/base-url';

export const API_BASE = pickApiBase(location, localStorage, import.meta.env.VITE_API_URL);

export const IS_DEMO = API_BASE === DEMO_BASE;
