import { kv } from '@/lib/store';
import { isAdmin, unauthorized } from '@/lib/session';
import { asDay, lastDates, summarise } from '@/lib/stats';

export const dynamic = 'force-dynamic';

/** Daily summaries for the last 2 x days (the second half is for "vs previous period"). */
export async function GET(req: Request) {
  if (!(await isAdmin())) return unauthorized();
  const days = Math.min(90, Math.max(1, Number(new URL(req.url).searchParams.get('days')) || 30));
  const store = kv('stats');
  const dates = lastDates(days * 2);
  const rows = [];
  for (let i = 0; i < dates.length; i += 30) {
    const batch = dates.slice(i, i + 30);
    rows.push(...(await Promise.all(batch.map(async (d) => summarise(d, asDay(await store.getJSON('stats/' + d)))))));
  }
  return Response.json({ days: rows });
}
