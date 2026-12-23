import { describe, expect, it } from 'vitest';
import {
  ApiError,
  ERROR_CODES,
  errorFromResponse,
  isSessionExpired,
  messageFor,
  networkError,
  sessionExpiredError,
} from '../errors';

describe('ApiError', () => {
  it('takes the message from detail, otherwise from the status', () => {
    expect(new ApiError(400, { detail: 'Bad' }).message).toBe('Bad');
    expect(new ApiError(404).message).toBe(messageFor(404));
    expect(new ApiError(503).message).toBe(messageFor(500));
  });

  it('field() and text read field errors', () => {
    const e = new ApiError(400, { errors: { email: ['Taken', 'More'], phone: 'Invalid' } });
    expect(e.field('email')).toBe('Taken');
    expect(e.field('phone')).toBe('Invalid');
    expect(e.field('none')).toBe('');
    expect(e.text).toBe('Taken More Invalid');
  });

  it('text without field errors is detail', () => {
    expect(new ApiError(400, { detail: 'General', errors: {} }).text).toBe('General');
  });
});

describe('error codes', () => {
  it('session expired', () => {
    const e = sessionExpiredError();
    expect(e.status).toBe(401);
    expect(e.code).toBe(ERROR_CODES.sessionExpired);
    expect(isSessionExpired(e)).toBe(true);
    expect(isSessionExpired(new Error('x'))).toBe(false);
  });

  it('timeout: different text for reads and writes', () => {
    const timeout = Object.assign(new Error('t'), { name: 'TimeoutError' });
    const get = networkError(timeout, 'GET');
    const post = networkError(timeout, 'POST');
    expect(get.code).toBe('TIMEOUT');
    expect(get.status).toBe(0);
    expect(post.message).not.toBe(get.message);
  });

  it('lost connection is status 0 without a code', () => {
    const e = networkError(new TypeError('fail'), 'GET');
    expect(e.status).toBe(0);
    expect(e.code).toBe('');
  });
});

describe('errorFromResponse', () => {
  it('parses Problem Details', async () => {
    const r = new Response(JSON.stringify({ code: 'USER_NOT_APPROVED', detail: 'Wait' }), {
      status: 403,
    });
    const e = await errorFromResponse(r);
    expect(e.status).toBe(403);
    expect(e.code).toBe(ERROR_CODES.userNotApproved);
    expect(e.message).toBe('Wait');
  });

  it('non-JSON body keeps only the status', async () => {
    const e = await errorFromResponse(new Response('<html>', { status: 502 }));
    expect(e.code).toBe('');
    expect(e.message).toBe(messageFor(502));
  });
});
