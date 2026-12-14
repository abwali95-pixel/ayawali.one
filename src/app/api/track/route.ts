import { kv } from '@/lib/store';
import { isAdmin } from '@/lib/session';
import { secret } from '@/lib/auth';
import { clientIp, readText } from '@/lib/http';
import { apply, asDay, countryOf, dayKey, deviceOf, isBot, sourceOf, visitorHash, type TrackEvent } from '@/lib/stats';

const ID = /^[A-Za-z0-9_-]{1,40}$/;
const ok = () => new Response(null, { status: 204 });

/**
 * Counts a visit, a link tap or a language switch. Always answers 204 so a
 * failure here never affects the visitor. Netlify Blobs has no atomic update,
 * so two events in the same instant can overwrite each other; fine for a
 * personal page.
 */
export async function POST(req: Request) {
  try {
    const ua = req.headers.get('user-agent') || '';
    if (isBot(ua) || (await isAdmin())) return ok();
    const text = await readText(req, 2048);
    const body = JSON.parse(text || '{}') as Record<string, unknown>;
    const s = (v: unknown, n = 300) => (typeof v === 'string' ? v.slice(0, n) : '');
    const now = new Date();
    let ev: TrackEvent;
    if (body.e === 'view') {
      let salt = 'ayw';
      try {
        salt = secret();
      } catch {}
      const host = req.headers.get('x-forwarded-host') || req.headers.get('host') || '';
      ev = {
        e: 'view',
        lang: s(body.lang, 4),
        src: sourceOf(s(body.ref), s(body.src, 40), host),
        ctry: countryOf(req.headers),
        dev: deviceOf(ua),
        visitor: visitorHash(clientIp(req.headers), ua, now.toISOString().slice(0, 10), salt),
      };
    } else if (body.e === 'tap' && ID.test(s(body.id, 40))) ev = { e: 'tap', id: s(body.id, 40) };
    else if (body.e === 'lang') ev = { e: 'lang', lang: s(body.lang, 4) };
    else return ok();
    const store = kv('stats');
    const key = dayKey(now);
    const day = asDay(await store.getJSON(key));
    await store.setJSON(key, apply(day, ev));
  } catch (err) {
    console.error('track failed', err);
  }
  return ok();
}
