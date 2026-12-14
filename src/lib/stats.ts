/*
 * Privacy-friendly visit counting. No cookies and no raw IP addresses are kept:
 * a unique visitor is a salted hash of IP + browser that changes every day.
 * Each day is one JSON record: stats/YYYY-MM-DD.
 */
import { createHash } from 'node:crypto';
import { LANGS } from './types';

export type Counts = Record<string, number>;

export interface Day {
  visits: number;
  /** Hashes of today's visitors (only used to count uniques). */
  uniq: string[];
  taps: Counts;
  src: Counts;
  ctry: Counts;
  lang: Counts;
  dev: Counts;
}

export interface DaySummary extends Omit<Day, 'uniq'> {
  date: string;
  uniques: number;
}

export const emptyDay = (): Day => ({ visits: 0, uniq: [], taps: {}, src: {}, ctry: {}, lang: {}, dev: {} });

export const MAX_UNIQ = 20000;
const MAX_KEYS = 60;

export const dayKey = (d = new Date()) => 'stats/' + d.toISOString().slice(0, 10);

export const isBot = (ua: string) => !ua || /bot|crawl|spider|slurp|preview|facebookexternalhit|embedly|headless|lighthouse|curl|wget|python|node-fetch/i.test(ua);

export function deviceOf(ua: string): 'Mobile' | 'Tablet' | 'Desktop' {
  if (/ipad|tablet|kindle|silk|(android(?!.*mobile))/i.test(ua)) return 'Tablet';
  if (/mobi|iphone|ipod|android/i.test(ua)) return 'Mobile';
  return 'Desktop';
}

const SOURCES: [RegExp, string][] = [
  [/instagram/i, 'Instagram'],
  [/tiktok/i, 'TikTok'],
  [/facebook|fb\.(com|me)/i, 'Facebook'],
  [/snapchat/i, 'Snapchat'],
  [/(^|\.)(x|twitter|t)\.(com|co)$/i, 'X'],
  [/whatsapp|wa\.me/i, 'WhatsApp'],
  [/telegram|t\.me/i, 'Telegram'],
  [/spotify/i, 'Spotify'],
  [/jawaker/i, 'Jawaker'],
  [/google\./i, 'Google'],
  [/bing\./i, 'Bing'],
];

/** Where a visit came from: an explicit ?utm_source, else the referrer's site, else Direct. */
export function sourceOf(ref: string, src: string, ownHost?: string): string {
  const tag = src.trim().slice(0, 40);
  if (tag) {
    const hit = SOURCES.find(([re]) => re.test(tag));
    return hit ? hit[1] : tag.toLowerCase();
  }
  let host = '';
  try {
    host = new URL(ref).hostname.replace(/^www\.|^m\.|^l\.|^lm\./, '');
  } catch {
    return 'Direct';
  }
  if (!host || (ownHost && host === ownHost.replace(/^www\./, ''))) return 'Direct';
  const hit = SOURCES.find(([re]) => re.test(host));
  return hit ? hit[1] : host.slice(0, 60);
}

/** Two-letter country code from Netlify's geo headers, or '??'. */
export function countryOf(h: Headers): string {
  const plain = h.get('x-country') || '';
  if (/^[A-Z]{2}$/i.test(plain)) return plain.toUpperCase();
  const geo = h.get('x-nf-geo');
  if (geo) {
    try {
      const raw = geo.trim().startsWith('{') ? geo : Buffer.from(geo, 'base64').toString('utf8');
      const code = JSON.parse(raw)?.country?.code;
      if (typeof code === 'string' && /^[A-Z]{2}$/i.test(code)) return code.toUpperCase();
    } catch {}
  }
  return '??';
}

export function visitorHash(ip: string, ua: string, date: string, salt: string): string {
  return createHash('sha256').update(`${salt}|${date}|${ip}|${ua}`).digest('base64url').slice(0, 16);
}

const bump = (c: Counts, k: string) => {
  if (k in c || Object.keys(c).length < MAX_KEYS) c[k] = (c[k] || 0) + 1;
  else c.Other = (c.Other || 0) + 1;
};

export type TrackEvent =
  | { e: 'view'; lang: string; src: string; ctry: string; dev: string; visitor: string }
  | { e: 'tap'; id: string }
  | { e: 'lang'; lang: string };

/** Applies one event to a day record (mutates and returns it). */
export function apply(day: Day, ev: TrackEvent): Day {
  if (ev.e === 'view') {
    day.visits++;
    if (!day.uniq.includes(ev.visitor) && day.uniq.length < MAX_UNIQ) day.uniq.push(ev.visitor);
    bump(day.src, ev.src);
    bump(day.ctry, ev.ctry);
    bump(day.dev, ev.dev);
    if ((LANGS as readonly string[]).includes(ev.lang)) bump(day.lang, ev.lang);
  } else if (ev.e === 'tap') {
    bump(day.taps, ev.id);
  } else if (ev.e === 'lang' && (LANGS as readonly string[]).includes(ev.lang)) {
    bump(day.lang, ev.lang);
  }
  return day;
}

/** Normalises a stored record so a bad or old blob never breaks the dashboard. */
export function asDay(x: unknown): Day {
  const d = emptyDay();
  if (!x || typeof x !== 'object') return d;
  const o = x as Record<string, unknown>;
  const counts = (v: unknown): Counts =>
    v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([, n]) => typeof n === 'number' && n >= 0)) as Counts : {};
  return {
    visits: typeof o.visits === 'number' ? o.visits : 0,
    uniq: Array.isArray(o.uniq) ? o.uniq.filter((s) => typeof s === 'string') : [],
    taps: counts(o.taps),
    src: counts(o.src),
    ctry: counts(o.ctry),
    lang: counts(o.lang),
    dev: counts(o.dev),
  };
}

export const summarise = (date: string, d: Day): DaySummary => {
  const { uniq, ...rest } = d;
  return { date, uniques: uniq.length, ...rest };
};

/** The last n dates (UTC), oldest first, ending today. */
export function lastDates(n: number, today = new Date()): string[] {
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - i));
    out.push(d.toISOString().slice(0, 10));
  }
  return out;
}
