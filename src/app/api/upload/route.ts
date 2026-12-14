import { randomBytes } from 'node:crypto';
import { kv } from '@/lib/store';
import { isAdmin, unauthorized } from '@/lib/session';
import { forbidden, sameOrigin } from '@/lib/http';
import { MAX_UPLOAD, sniffImage } from '@/lib/media';

export async function POST(req: Request) {
  if (!sameOrigin(req)) return forbidden();
  if (!(await isAdmin())) return unauthorized();
  if (Number(req.headers.get('content-length') || 0) > MAX_UPLOAD + 64 * 1024) {
    return Response.json({ error: 'Images must be under 5 MB' }, { status: 413 });
  }
  const form = await req.formData().catch(() => null);
  const file = form?.get('file');
  if (!(file instanceof Blob)) return Response.json({ error: 'No file' }, { status: 400 });
  if (file.size > MAX_UPLOAD) return Response.json({ error: 'Images must be under 5 MB' }, { status: 413 });
  const data = await file.arrayBuffer();
  const type = sniffImage(new Uint8Array(data.slice(0, 16)));
  if (!type) return Response.json({ error: 'Please upload a PNG, JPEG, GIF or WebP image' }, { status: 415 });
  const id = randomBytes(12).toString('base64url');
  await kv('media').setBytes(id, data, type);
  return Response.json({ url: '/api/media/' + id });
}
