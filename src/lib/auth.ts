import { createHmac, timingSafeEqual } from 'node:crypto';

export const COOKIE = 'ayw_admin';
export const SESSION_DAYS = 14;

/** The signing secret. SESSION_SECRET is preferred; the password is a fallback so a fresh deploy still works. */
export function secret(env: NodeJS.ProcessEnv = process.env): string {
  const s = env.SESSION_SECRET || (env.ADMIN_PASSWORD ? 'pw:' + env.ADMIN_PASSWORD : '');
  if (!s) throw new Error('Set ADMIN_PASSWORD (and ideally SESSION_SECRET) in the environment');
  return s;
}

const sign = (payload: string, key: string) => createHmac('sha256', key).update(payload).digest('base64url');

const same = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

/** Compares a typed password with ADMIN_PASSWORD in constant time. */
export function checkPassword(given: unknown, env: NodeJS.ProcessEnv = process.env): boolean {
  const real = env.ADMIN_PASSWORD;
  if (!real || typeof given !== 'string') return false;
  const k = 'cmp';
  return same(sign(given, k), sign(real, k));
}

export function createSession(now = Date.now(), env: NodeJS.ProcessEnv = process.env): string {
  const exp = String(now + SESSION_DAYS * 864e5);
  return exp + '.' + sign('admin.' + exp, secret(env));
}

export function verifySession(token: string | undefined | null, now = Date.now(), env: NodeJS.ProcessEnv = process.env): boolean {
  if (!token) return false;
  const [exp, sig] = token.split('.');
  if (!exp || !sig || !/^\d+$/.test(exp) || Number(exp) < now) return false;
  try {
    return same(sig, sign('admin.' + exp, secret(env)));
  } catch {
    return false;
  }
}
