import { LANGS, THEME_IDS, type Content, type Text } from './types';
import { defaultContent } from './defaults';
import { safeImg } from './links';

const MAX = { short: 120, text: 600, url: 500, links: 40, hl: 20 };
const ID = /^[A-Za-z0-9_-]{1,32}$/;

const str = (v: unknown, max: number): string => (typeof v === 'string' ? v.slice(0, max) : '');
const bool = (v: unknown, d: boolean): boolean => (typeof v === 'boolean' ? v : d);
const text = (v: unknown, max: number): Text => {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  return Object.fromEntries(LANGS.map((l) => [l, str(o[l], max)])) as Text;
};
const img = (v: unknown): string | null => (typeof v === 'string' ? safeImg(v) : null);
const arr = (v: unknown): Record<string, unknown>[] =>
  Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : [];

/**
 * Turns untrusted JSON from the dashboard into valid Content.
 * Unknown fields are dropped, strings are cut to size and images must be uploads.
 * Throws if the result is not usable.
 */
export function sanitizeContent(input: unknown): Content {
  if (!input || typeof input !== 'object') throw new Error('Content must be an object');
  const i = input as Record<string, unknown>;
  const d = defaultContent();
  const seen = new Set<string>();
  const uniq = (id: unknown) => {
    const s = str(id, 32);
    if (!ID.test(s) || seen.has(s)) throw new Error('Bad or repeated id: ' + s);
    seen.add(s);
    return s;
  };
  const song = (i.song && typeof i.song === 'object' ? i.song : {}) as Record<string, unknown>;
  const moneyIn = arr(i.money);
  return {
    v: 2,
    theme: THEME_IDS.includes(i.theme as never) ? (i.theme as Content['theme']) : d.theme,
    anim: bool(i.anim, true),
    lang: LANGS.includes(i.lang as never) ? (i.lang as Content['lang']) : 'en',
    handle: str(i.handle, MAX.short),
    photo: img(i.photo),
    bg: img(i.bg),
    name: text(i.name, MAX.short),
    bio: text(i.bio, MAX.text),
    links: arr(i.links).slice(0, MAX.links).map((l) => ({
      id: uniq(l.id),
      ic: str(l.ic, 20) || 'link',
      kind: l.kind === 'mail' || l.kind === 'tel' ? l.kind : 'url',
      v: str(l.v, MAX.url),
      img: img(l.img),
      on: bool(l.on, true),
      ...(l.custom ? { custom: true } : {}),
      t: text(l.t, MAX.short),
    })),
    hl: arr(i.hl).slice(0, MAX.hl).map((h) => ({
      id: uniq(h.id),
      ic: str(h.ic, 20) || 'heart',
      img: img(h.img),
      url: str(h.url, MAX.url),
      t: text(h.t, MAX.short),
    })),
    song: {
      title: str(song.title, MAX.short),
      artist: str(song.artist, MAX.short),
      url: str(song.url, MAX.url),
      img: img(song.img),
    },
    tts: [0, 1, 2].map((k) => str(Array.isArray(i.tts) ? i.tts[k] : '', 12) || d.tts[k]) as Content['tts'],
    money: d.money.map((m) => {
      const got = moneyIn.find((x) => x.id === m.id) || {};
      return { ...m, url: str(got.url, MAX.url) || m.url, on: bool(got.on, m.on) };
    }),
  };
}
