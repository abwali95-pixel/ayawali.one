import { describe, expect, it } from 'vitest';
import { checkPassword, createSession, verifySession, SESSION_DAYS } from '@/lib/auth';

const env = { ADMIN_PASSWORD: 'correct horse', SESSION_SECRET: 's3cret' } as unknown as NodeJS.ProcessEnv;

describe('auth', () => {
  it('accepts only the right password', () => {
    expect(checkPassword('correct horse', env)).toBe(true);
    expect(checkPassword('correct hors', env)).toBe(false);
    expect(checkPassword(undefined, env)).toBe(false);
    expect(checkPassword('x', {} as unknown as NodeJS.ProcessEnv)).toBe(false);
  });

  it('issues sessions that verify until they expire', () => {
    const now = 1_700_000_000_000;
    const t = createSession(now, env);
    expect(verifySession(t, now + 1000, env)).toBe(true);
    expect(verifySession(t, now + SESSION_DAYS * 864e5 + 1, env)).toBe(false);
  });

  it('rejects tampered or foreign tokens', () => {
    const now = Date.now();
    const t = createSession(now, env);
    const [exp, sig] = t.split('.');
    expect(verifySession(`${Number(exp) + 1}.${sig}`, now, env)).toBe(false);
    expect(verifySession(t, now, { ...env, SESSION_SECRET: 'other' })).toBe(false);
    expect(verifySession('', now, env)).toBe(false);
    expect(verifySession('abc', now, env)).toBe(false);
  });
});
