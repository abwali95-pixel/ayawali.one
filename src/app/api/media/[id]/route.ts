import { kv } from '@/lib/store';
import { MEDIA_ID, sniffImage } from '@/lib/media';

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (!MEDIA_ID.test(id)) return new Response('Not found', { status: 404 });
  const hit = await kv('media').getBytes(id);
  if (!hit) return new Response('Not found', { status: 404 });
  const type = sniffImage(new Uint8Array(hit.data.slice(0, 16)));
  if (!type) return new Response('Not found', { status: 404 });
  return new Response(hit.data, {
    headers: {
      'Content-Type': type,
      // Uploads never change: each upload gets a new id.
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Content-Security-Policy': "default-src 'none'",
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
