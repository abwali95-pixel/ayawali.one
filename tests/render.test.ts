import { describe, expect, it } from 'vitest';
import { card, initialView } from '@/client/render';
import { defaultContent } from '@/lib/defaults';
import { THEME_IDS } from '@/lib/types';

describe('card renderer', () => {
  it('renders every theme in every language', () => {
    for (const theme of THEME_IDS)
      for (const lang of ['en', 'ar', 'sv'] as const) {
        const html = card({ ...defaultContent(), theme }, lang, initialView());
        expect(html).toContain(`t-${theme}`);
        expect(html).toContain(`dir="${lang === 'ar' ? 'rtl' : 'ltr'}"`);
      }
  });

  it('escapes admin text and hides switched-off links', () => {
    const c = defaultContent();
    c.theme = 'ig';
    c.name.en = '<img src=x onerror=alert(1)>';
    c.links[0].on = false;
    const html = card(c, 'en', initialView());
    expect(html).not.toContain('<img src=x');
    expect(html).not.toContain('tiktok.com/@ayawali');
  });

  it('embeds the Spotify player for a track link', () => {
    const html = card({ ...defaultContent(), theme: 'sp' }, 'en', initialView());
    expect(html).toContain('https://open.spotify.com/embed/track/0VjIjW4GlUZAMYd2vXMi3b');
  });

  it('opens external links in a new tab', () => {
    const html = card({ ...defaultContent(), theme: 'ig' }, 'en', initialView());
    expect(html).toMatch(/href="https:\/\/www\.instagram\.com\/ayawali" data-go="ig" target="_blank" rel="noopener noreferrer"/);
  });
});
