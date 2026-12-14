import 'server-only';
import { cookies } from 'next/headers';
import { COOKIE, verifySession } from './auth';

export async function isAdmin(): Promise<boolean> {
  const jar = await cookies();
  return verifySession(jar.get(COOKIE)?.value);
}

export const unauthorized = () => Response.json({ error: 'Not signed in' }, { status: 401 });
