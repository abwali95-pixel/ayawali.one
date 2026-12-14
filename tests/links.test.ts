import { describe, expect, it } from 'vitest';
import { esc, linkHref, safeUrl, spotifyTrackId } from '@/lib/links';
import { sniffImage } from '@/lib/media';

describe('links', () => {
  it('only allows http(s) URLs', () => {
    expect(safeUrl('https://x.com/a')).toBe('https://x.com/a');
    expect(safeUrl('javascript:alert(1)')).toBe('#');
    expect(safeUrl('')).toBe('#');
  });

  it('builds mailto and tel links', () => {
    expect(linkHref({ kind: 'mail', v: 'hi@ayawali.one' })).toBe('mailto:hi@ayawali.one');
    expect(linkHref({ kind: 'mail', v: 'not an email' })).toBe('#');
    expect(linkHref({ kind: 'tel', v: '+46 70 555 01 23' })).toBe('tel:+46705550123');
  });

  it('reads Spotify track ids', () => {
    expect(spotifyTrackId('https://open.spotify.com/track/0VjIjW4GlUZAMYd2vXMi3b?si=abc')).toBe('0VjIjW4GlUZAMYd2vXMi3b');
    expect(spotifyTrackId('https://open.spotify.com/intl-sv/track/0VjIjW4GlUZAMYd2vXMi3b')).toBe('0VjIjW4GlUZAMYd2vXMi3b');
    expect(spotifyTrackId('https://open.spotify.com/album/0VjIjW4GlUZAMYd2vXMi3b')).toBeNull();
    expect(spotifyTrackId('https://evil.com/track/0VjIjW4GlUZAMYd2vXMi3b')).toBeNull();
  });

  it('escapes HTML', () => {
    expect(esc('<a href="x">\'</a>')).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&lt;/a&gt;');
  });

  it('recognises image types by their bytes, never SVG', () => {
    expect(sniffImage(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10]))).toBe('image/png');
    expect(sniffImage(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe('image/jpeg');
    expect(sniffImage(new TextEncoder().encode('<svg onload=alert(1)>'))).toBeNull();
  });
});
