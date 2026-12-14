import { cookies } from 'next/headers';
import { COOKIE } from '@/lib/auth';
import { forbidden, sameOrigin } from '@/lib/http';

export async function POST(req: Request) {
  if (!sameOrigin(req)) return forbidden();
  (await cookies()).delete(COOKIE);
  return Response.json({ ok: true });
}
