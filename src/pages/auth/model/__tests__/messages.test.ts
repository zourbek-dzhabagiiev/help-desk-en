import { describe, expect, it } from 'vitest';
import { ApiError } from '@/shared/api';
import type { Me } from '@/shared/auth';
import { loginErrorText, registerFailure, welcomeText } from '../messages';

describe('sign-in error text', () => {
  it('account pending approval and blocked', () => {
    expect(loginErrorText(new ApiError(403, { code: 'USER_NOT_APPROVED' }))).toMatch(
      /isn’t approved yet/,
    );
    expect(loginErrorText(new ApiError(403, { code: 'USER_BLOCKED' }))).toMatch(/blocked/);
  });
  it('wrong credentials: 400 and 401', () => {
    expect(loginErrorText(new ApiError(401))).toBe('Wrong email or password.');
    expect(loginErrorText(new ApiError(400))).toBe('Wrong email or password.');
  });
  it('timeout and lost connection show the client’s text', () => {
    expect(
      loginErrorText(
        new ApiError(0, { code: 'TIMEOUT', detail: 'The server is taking too long to respond.' }),
      ),
    ).toBe('The server is taking too long to respond.');
    expect(loginErrorText(new ApiError(0))).toMatch(/Can’t reach/);
    expect(loginErrorText(new ApiError(429))).toMatch(/Too many/);
  });
  it('unrelated error', () => {
    expect(loginErrorText(new Error('x'))).toBe('Couldn’t sign in.');
  });
});

describe('sign-up error', () => {
  it('a server field error is attached to the field', () => {
    const e = new ApiError(400, { errors: { email: ['This email is already taken'] } });
    expect(registerFailure(e)).toEqual({ field: 'email', message: 'This email is already taken' });
  });
  it('without a field, a general message', () => {
    expect(registerFailure(new ApiError(500))).toEqual({
      message: 'The server isn’t responding right now. Try again later.',
    });
    expect(registerFailure(new Error('x')).field).toBeUndefined();
  });
});

describe('welcome message', () => {
  it('name and role', () => {
    const me = { name: 'Ben Carter', roles: ['executor'] } as unknown as Me;
    expect(welcomeText(me)).toBe('Hello, Ben! You’re signed in as technician.');
  });
});
