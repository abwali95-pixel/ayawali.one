export const LANGS = ['en', 'ar', 'sv'] as const;
export type Lang = (typeof LANGS)[number];
export type Text = Record<Lang, string>;

export const THEME_IDS = ['ig', 'tt', 'jw', 'sp'] as const;
export type ThemeId = (typeof THEME_IDS)[number];

export type LinkKind = 'url' | 'mail' | 'tel';

export interface SiteLink {
  id: string;
  /** Built-in icon name (see ICONS in src/client/icons.ts). */
  ic: string;
  kind: LinkKind;
  /** URL, email address or phone number, depending on kind. */
  v: string;
  /** Uploaded icon (a /api/media/... URL) or null for the built-in icon. */
  img: string | null;
  on: boolean;
  custom?: boolean;
  t: Text;
}

export interface Highlight {
  id: string;
  ic: string;
  img: string | null;
  url: string;
  t: Text;
}

export interface MoneyLink {
  id: 'pp' | 'wi' | 'st';
  n: string;
  url: string;
  on: boolean;
}

export interface Song {
  title: string;
  artist: string;
  /** A Spotify track link, e.g. https://open.spotify.com/track/<id> */
  url: string;
  img: string | null;
}

export interface Content {
  v: 2;
  theme: ThemeId;
  anim: boolean;
  /** Default language for first-time visitors. */
  lang: Lang;
  handle: string;
  photo: string | null;
  bg: string | null;
  name: Text;
  bio: Text;
  links: SiteLink[];
  hl: Highlight[];
  song: Song;
  money: MoneyLink[];
  /** TikTok theme profile counters: following, followers, likes. Free text, e.g. "48.2K". */
  tts: [string, string, string];
}
