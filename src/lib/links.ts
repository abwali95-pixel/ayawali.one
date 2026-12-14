import type { SiteLink } from './types';

/** Only http(s) links are ever rendered; anything else becomes '#'. */
export const safeUrl = (u: string | null | undefined): string => (/^https?:\/\//i.test(u || '') ? (u as string) : '#');

/** An image reference is either an uploaded media URL or an inline data image. */
export const safeImg = (d: string | null | undefined): string | null =>
  /^\/api\/media\/[A-Za-z0-9_-]+$/.test(d || '') || /^data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=]+$/.test(d || '')
    ? (d as string)
    : null;

export const linkHref = (l: Pick<SiteLink, 'kind' | 'v'>): string => {
  if (l.kind === 'mail') return /^[^\s@<>"']+@[^\s@<>"']+$/.test(l.v) ? 'mailto:' + l.v : '#';
  if (l.kind === 'tel') {
    const n = String(l.v).replace(/[^\d+]/g, '');
    return n ? 'tel:' + n : '#';
  }
  return safeUrl(l.v);
};

/** Returns the Spotify track id from a track link, or null. */
export const spotifyTrackId = (url: string): string | null => {
  const m = /^https:\/\/open\.spotify\.com\/(?:intl-[a-z]{2}\/)?track\/([A-Za-z0-9]{22})(?:[/?#].*)?$/.exec(url.trim());
  return m ? m[1] : null;
};

export const esc = (s: unknown): string =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);
