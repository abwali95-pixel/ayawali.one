import { loadContent, saveContent } from '@/lib/content';
import { isAdmin, unauthorized } from '@/lib/session';
import { forbidden, readText, sameOrigin } from '@/lib/http';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!(await isAdmin())) return unauthorized();
  return Response.json(await loadContent());
}

export async function PUT(req: Request) {
  if (!sameOrigin(req)) return forbidden();
  if (!(await isAdmin())) return unauthorized();
  const text = await readText(req, 1_000_000);
  if (text === null) return Response.json({ error: 'Too large' }, { status: 413 });
  try {
    return Response.json(await saveContent(JSON.parse(text)));
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : 'Invalid content' }, { status: 400 });
  }
}
