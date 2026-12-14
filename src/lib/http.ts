import 'server-only';

/** Rejects cross-site writes: browsers always send Origin on POST/PUT, and it must be this site. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return true; // non-browser clients; they still need the admin cookie
  try {
    const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export const forbidden = () => Response.json({ error: 'Cross-site request refused' }, { status: 403 });

/** Reads a request body as text, refusing anything over `max` bytes. */
export async function readText(req: Request, max: number): Promise<string | null> {
  const len = Number(req.headers.get('content-length') || 0);
  if (len > max) return null;
  const text = await req.text();
  return Buffer.byteLength(text) > max ? null : text;
}

export const clientIp = (h: Headers) =>
  h.get('x-nf-client-connection-ip') || (h.get('x-forwarded-for') || '').split(',')[0].trim() || h.get('x-real-ip') || '';
