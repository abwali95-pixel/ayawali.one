import { describe, expect, it } from 'vitest';
import { apply, asDay, countryOf, deviceOf, emptyDay, isBot, lastDates, sourceOf, summarise } from '@/lib/stats';

describe('stats', () => {
  it('classifies devices and bots', () => {
    expect(deviceOf('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) Mobile/15E148')).toBe('Mobile');
    expect(deviceOf('Mozilla/5.0 (iPad; CPU OS 17_0)')).toBe('Tablet');
    expect(deviceOf('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toBe('Desktop');
    expect(isBot('Googlebot/2.1')).toBe(true);
    expect(isBot('')).toBe(true);
  });

  it('names traffic sources', () => {
    expect(sourceOf('https://l.instagram.com/?u=x', '')).toBe('Instagram');
    expect(sourceOf('https://www.tiktok.com/@a', '')).toBe('TikTok');
    expect(sourceOf('', '')).toBe('Direct');
    expect(sourceOf('https://ayawali.one/admin', '', 'ayawali.one')).toBe('Direct');
    expect(sourceOf('', 'whatsapp')).toBe('WhatsApp');
    expect(sourceOf('https://example.org/x', '')).toBe('example.org');
  });

  it('reads Netlify country headers', () => {
    expect(countryOf(new Headers({ 'x-country': 'se' }))).toBe('SE');
    const geo = Buffer.from(JSON.stringify({ country: { code: 'JO', name: 'Jordan' } })).toString('base64');
    expect(countryOf(new Headers({ 'x-nf-geo': geo }))).toBe('JO');
    expect(countryOf(new Headers())).toBe('??');
  });

  it('counts visits, uniques and taps', () => {
    const d = emptyDay();
    const view = { e: 'view', lang: 'ar', src: 'Instagram', ctry: 'SE', dev: 'Mobile', visitor: 'v1' } as const;
    apply(d, view);
    apply(d, view);
    apply(d, { ...view, visitor: 'v2', lang: 'xx' });
    apply(d, { e: 'tap', id: 'ig' });
    const s = summarise('2026-12-14', d);
    expect(s).toMatchObject({ visits: 3, uniques: 2, taps: { ig: 1 }, src: { Instagram: 3 }, lang: { ar: 2 } });
    expect('uniq' in s).toBe(false);
  });

  it('survives broken stored records', () => {
    expect(asDay('garbage')).toEqual(emptyDay());
    expect(asDay({ visits: 2, taps: { a: 1, b: 'x' } }).taps).toEqual({ a: 1 });
  });

  it('lists dates oldest first', () => {
    expect(lastDates(3, new Date('2026-03-01T10:00:00Z'))).toEqual(['2026-02-27', '2026-02-28', '2026-03-01']);
  });
});
