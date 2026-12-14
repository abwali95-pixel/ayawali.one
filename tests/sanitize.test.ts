import { describe, expect, it } from 'vitest';
import { sanitizeContent } from '@/lib/sanitize';
import { defaultContent } from '@/lib/defaults';

describe('sanitizeContent', () => {
  it('keeps valid content as it is', () => {
    const d = defaultContent();
    expect(sanitizeContent(d)).toEqual(d);
  });

  it('drops unsafe images and unknown fields, and clamps text', () => {
    const d = defaultContent() as unknown as Record<string, unknown>;
    const out = sanitizeContent({
      ...d,
      photo: 'javascript:alert(1)',
      bg: 'data:image/svg+xml;base64,PHN2Zz4=',
      evil: true,
      handle: 'x'.repeat(500),
      theme: 'nope',
    });
    expect(out.photo).toBeNull();
    expect(out.bg).toBeNull();
    expect('evil' in out).toBe(false);
    expect(out.handle.length).toBe(120);
    expect(out.theme).toBe('tt');
  });

  it('accepts uploaded media references', () => {
    const out = sanitizeContent({ ...defaultContent(), photo: '/api/media/abcDEF123_-x' });
    expect(out.photo).toBe('/api/media/abcDEF123_-x');
  });

  it('refuses bad or repeated ids', () => {
    const d = defaultContent();
    expect(() => sanitizeContent({ ...d, links: [d.links[0], d.links[0]] })).toThrow();
    expect(() => sanitizeContent({ ...d, links: [{ ...d.links[0], id: '<b>' }] })).toThrow();
  });

  it('only keeps the three known money links', () => {
    const out = sanitizeContent({ ...defaultContent(), money: [{ id: 'pp', url: 'https://paypal.me/aya', on: false }, { id: 'zz', url: 'https://x.y' }] });
    expect(out.money.map((m) => m.id)).toEqual(['pp', 'wi', 'st']);
    expect(out.money[0]).toMatchObject({ url: 'https://paypal.me/aya', on: false });
  });
});
