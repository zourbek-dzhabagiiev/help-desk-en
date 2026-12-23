import type { LoginResponseDto, ConsentDto, UserDto } from '../dto';
import type { RegisterBody, ProfilePatchBody } from '../bodies';
import { request } from '../client';
import { tokens } from '../tokens';

export const fetchMe = () => request<UserDto>('/auth/me/');

export const patchMe = (body: ProfilePatchBody) =>
  request<UserDto>('/auth/me/', { method: 'PATCH', body });

/* Saves the tokens; returns the user as is */
export async function login(email: string, password: string): Promise<UserDto> {
  const d = await request<LoginResponseDto>('/auth/login/', {
    method: 'POST',
    body: { email, password },
    auth: false,
  });
  tokens.set({ access: d.access, refresh: d.refresh });
  return d.user;
}

/* Tokens are erased in any case, even if the server didn’t respond */
export async function logout(): Promise<void> {
  const current = tokens.get();
  try {
    if (current) {
      await request<null>('/auth/logout/', { method: 'POST', body: { refresh: current.refresh } });
    }
  } catch {
    /* sign out locally */
  }
  tokens.set(null);
}

export const register = (body: RegisterBody) =>
  request<UserDto>('/auth/register/', { method: 'POST', body, auth: false });

export const fetchConsent = () => request<ConsentDto>('/consent/current/', { auth: false });
