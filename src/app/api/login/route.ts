import { cookies } from 'next/headers';
import { COOKIE, SESSION_DAYS, checkPassword, createSession } from '@/lib/auth';
import { forbidden, readText, sameOrigin } from '@/lib/http';

export async function POST(req: Request) {
  if (!sameOrigin(req)) return forbidden();
  if (!process.env.ADMIN_PASSWORD) {
    return Response.json({ error: 'ADMIN_PASSWORD is not set on the server. See README.' }, { status: 500 });
  }
  const text = await readText(req, 2048);
  let password: unknown;
  try {
    password = JSON.parse(text || '{}').password;
  } catch {}
  if (!checkPassword(password)) {
    await new Promise((r) => setTimeout(r, 800)); // slows down guessing
    return Response.json({ error: 'Wrong password' }, { status: 401 });
  }
  (await cookies()).set(COOKIE, createSession(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_DAYS * 86400,
  });
  return Response.json({ ok: true });
}
