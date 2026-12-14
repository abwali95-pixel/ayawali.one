/* Static data for the public page: interface strings, themes, gifts, emotes and icons. */
import type { Lang, ThemeId } from '@/lib/types';

export const LANG_LABEL: Record<Lang, string> = { en: 'EN', ar: 'العربية', sv: 'SV' };
export const LANG_NAME: Record<Lang, string> = { en: 'English', ar: 'Arabic', sv: 'Swedish' };

export interface UIText {
  send: string; sendSub: string; via: string; made: string; live: string; gifts: string; giftsSub: string;
  you: string; sent: string; anthem: string; openSp: string; daily: string; won: string; top: string;
  emotes: string; msgs: string; promo: string; promoSub: string; seeMore: string; qm: string[];
  sendg: string; links: string; home: string; store: string; games: string; bio: string; fee: string;
  shared: string; follow: string; followingB: string; message: string; st: [string, string, string];
  tl: string; tg: string; close: string; prev: string; next: string; share: string;
}

export const UI: Record<Lang, UIText> = {
  en: {
    send: 'Send a gift', sendSub: 'Opens the payment site. Nothing is paid on this page.', via: 'Send with',
    made: 'Made with love', live: 'LIVE', gifts: 'Send a gift', giftsSub: 'Just for fun', you: 'You', sent: 'sent',
    anthem: 'My anthem', openSp: 'Open in Spotify', daily: 'Daily gift', won: '+500 coins', top: 'Top fans',
    emotes: 'Emotes', msgs: 'Messages', promo: 'Play a round with me', promoSub: 'Tap to open my game link',
    seeMore: 'See more', qm: ['Well played!', 'Hurry up 😅', 'Good game', 'Yalla!'],
    sendg: 'Send', links: 'Links', home: 'Home', store: 'Gifts', games: 'Play', bio: 'About me',
    fee: 'Opens the payment site', shared: 'Link copied', follow: 'Follow', followingB: 'Following',
    message: 'Message', st: ['Following', 'Followers', 'Likes'], tl: 'Links', tg: 'Gifts',
    close: 'Close', prev: 'Previous', next: 'Next', share: 'Share',
  },
  ar: {
    send: 'أرسل هدية', sendSub: 'يفتح موقع الدفع. لا يتم أي دفع في هذه الصفحة.', via: 'أرسل عبر',
    made: 'صُنع بحب', live: 'مباشر', gifts: 'أرسل هدية', giftsSub: 'للمتعة فقط', you: 'أنت', sent: 'أرسل',
    anthem: 'نشيدي', openSp: 'افتح في سبوتيفاي', daily: 'الهدية اليومية', won: '+500 عملة', top: 'أفضل المتابعين',
    emotes: 'ملصقات', msgs: 'رسائل', promo: 'العب معي جولة', promoSub: 'اضغط لفتح رابط اللعبة',
    seeMore: 'المزيد', qm: ['كفو!', 'يلا بسرعة 😅', 'لعبة حلوة', 'صحة!'],
    sendg: 'إرسال', links: 'الروابط', home: 'الرئيسية', store: 'هدايا', games: 'العب', bio: 'عني',
    fee: 'يفتح موقع الدفع', shared: 'تم نسخ الرابط', follow: 'متابعة', followingB: 'تتابع',
    message: 'رسالة', st: ['يتابع', 'متابِع', 'إعجاب'], tl: 'الروابط', tg: 'الهدايا',
    close: 'إغلاق', prev: 'السابق', next: 'التالي', share: 'مشاركة',
  },
  sv: {
    send: 'Skicka en gåva', sendSub: 'Öppnar betalsidan. Inget betalas på den här sidan.', via: 'Skicka med',
    made: 'Gjord med kärlek', live: 'LIVE', gifts: 'Skicka en gåva', giftsSub: 'Bara på skoj', you: 'Du', sent: 'skickade',
    anthem: 'Min låt', openSp: 'Öppna i Spotify', daily: 'Daglig gåva', won: '+500 mynt', top: 'Toppfans',
    emotes: 'Emotes', msgs: 'Meddelanden', promo: 'Spela en runda med mig', promoSub: 'Tryck för att öppna min spellänk',
    seeMore: 'Se mer', qm: ['Bra spelat!', 'Skynda dig 😅', 'Bra match', 'Kör!'],
    sendg: 'Skicka', links: 'Länkar', home: 'Hem', store: 'Gåvor', games: 'Spela', bio: 'Om mig',
    fee: 'Öppnar betalsidan', shared: 'Länken kopierad', follow: 'Följ', followingB: 'Följer',
    message: 'Meddelande', st: ['Följer', 'Följare', 'Gilla'], tl: 'Länkar', tg: 'Gåvor',
    close: 'Stäng', prev: 'Föregående', next: 'Nästa', share: 'Dela',
  },
};

export const THEMES: { id: ThemeId; short: string; name: string; sw: string[] }[] = [
  { id: 'ig', short: 'IG', name: 'IG style', sw: ['#feda75', '#d62976', '#4f5bd5'] },
  { id: 'tt', short: 'TikTok', name: 'TikTok style', sw: ['#000', '#25f4ee', '#fe2c55'] },
  { id: 'jw', short: 'Jawaker', name: 'Jawaker style', sw: ['#232327', '#f5c04a', '#6d52e6'] },
  { id: 'sp', short: 'Spotify', name: 'Spotify style', sw: ['#121212', '#1ed760', '#2a2a2a'] },
];

export type GiftFx = 'hearts' | 'fireworks' | 'speed' | 'bubbles' | 'stars' | 'confetti' | 'galaxy';
export interface Gift { e: string; n: Record<Lang, string>; c: number; bg: [string, string]; fx: GiftFx; mv: string }

export const GIFTS: Gift[] = [
  { e: '🌹', n: { en: 'Rose', ar: 'وردة', sv: 'Ros' }, c: 1, bg: ['#ff6b9a66', '#2a0010f0'], fx: 'hearts', mv: 'pop' },
  { e: '🎆', n: { en: 'Fireworks', ar: 'ألعاب نارية', sv: 'Fyrverkeri' }, c: 1088, bg: ['#2a2f8a99', '#05061af2'], fx: 'fireworks', mv: 'pop' },
  { e: '🏎️', n: { en: 'Sports car', ar: 'سيارة سباق', sv: 'Sportbil' }, c: 7000, bg: ['#ff7a1a66', '#1a0800f2'], fx: 'speed', mv: 'drive' },
  { e: '🐋', n: { en: 'Whale', ar: 'حوت', sv: 'Val' }, c: 15000, bg: ['#1fa2ff77', '#001a33f2'], fx: 'bubbles', mv: 'swim' },
  { e: '🚀', n: { en: 'Rocket', ar: 'صاروخ', sv: 'Raket' }, c: 20000, bg: ['#4b6bff66', '#020414f5'], fx: 'stars', mv: 'rise' },
  { e: '🦁', n: { en: 'Lion', ar: 'أسد', sv: 'Lejon' }, c: 29999, bg: ['#ffcf3f99', '#3a1c00f2'], fx: 'confetti', mv: 'roar' },
  { e: '🌌', n: { en: 'Universe', ar: 'الكون', sv: 'Universum' }, c: 34999, bg: ['#9b5cff77', '#05010ff5'], fx: 'galaxy', mv: 'orbit' },
];

/** Emote stickers: emoji, optional caption, optional caption colour (g = green, r = red). */
export const EMOTES: [string, string, string?][] = [
  ['😂', 'هههه', 'g'], ['😎', ''], ['🤬', '', 'r'], ['🥳', ''], ['👑', 'كفو'], ['🤝', 'صحة', 'g'],
  ['🫣', ''], ['💪', ''], ['🥹', ''], ['🔥', 'نار', 'r'], ['🙈', ''], ['🤩', ''],
];

export const EQ = [0.9, 0.6, 1.2, 0.7, 1, 0.5, 1.1, 0.8, 0.65, 1.3, 0.75, 0.95, 0.55];
export const VIEWS = ['48.2K', '31.9K', '12.4K', '9,870', '22.1K', '6,540', '3,210', '1,980', '2,450', '15.7K'];

/** Built-in line icons (24x24, stroked). Keys are stored in content as `ic`. */
export const ICONS: Record<string, string> = {
  video: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9l5 3-5 3z"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-4 3-6 6.5-6s6 2 6.5 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16.5 14c2.8.2 4.6 2 5 5"/>',
  note: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  cards: '<rect x="3" y="7" width="11" height="14" rx="2"/><path d="M8 4h9a3 3 0 0 1 3 3v10"/>',
  smile: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0M9 10h.01M15 10h.01"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  phone: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  work: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2M3 12h18"/>',
  quote: '<path d="M5 5h14v10H9l-4 4z"/><path d="M9 9h6M9 12h4"/>',
  gift: '<rect x="3" y="9" width="18" height="12" rx="1"/><path d="M3 13h18M12 9v12M12 9C10 4 5 4 6 8c.3 1 3 1 6 1zm0 0c2-5 7-5 6-1-.3 1-3 1-6 1z"/>',
  plane: '<path d="M3 13l18-8-6 16-3-7z"/>',
  heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
  send: '<path d="M4 12l16-8-6 16-3-6z"/><path d="M11 14l9-10"/>',
  link: '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>',
};

export const svg = (n: string) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ICONS.link}</svg>`;

export const COIN = '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="#b77d10"/><circle cx="16" cy="15" r="14" fill="#f5c04a"/><circle cx="16" cy="15" r="10.5" fill="#e6a817"/><path d="M16 8.5l2 4.3 4.6.5-3.4 3.1 1 4.6-4.2-2.4-4.2 2.4 1-4.6-3.4-3.1 4.6-.5z" fill="#fff3b0"/></svg>';
export const FEZ = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 27l2.5-19h11L24 27z" fill="#d32f2f"/><path d="M8 27l2.5-19h4L13 27z" fill="#e85a4f"/><ellipse cx="16" cy="8" rx="5.5" ry="2" fill="#b71c1c"/><path d="M16 7c3 0 5 3 6 9" stroke="#222" stroke-width="1.6" fill="none"/><path d="M21 15l2.5 6-3 .5z" fill="#222"/><path d="M8 25h16v2H8z" fill="#a31818"/></svg>';
export const GEAR = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M10.3 2h3.4l.5 2.6 1.9.8 2.2-1.5 2.4 2.4-1.5 2.2.8 1.9 2.6.5v3.4l-2.6.5-.8 1.9 1.5 2.2-2.4 2.4-2.2-1.5-1.9.8-.5 2.6h-3.4l-.5-2.6-1.9-.8-2.2 1.5-2.4-2.4 1.5-2.2-.8-1.9L2 13.7v-3.4l2.6-.5.8-1.9-1.5-2.2 2.4-2.4 2.2 1.5 1.9-.8zM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z"/></svg>';
export const NEWS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 3l4 4 4-4"/><circle cx="8.5" cy="13.5" r="2.5"/><path d="M14 12h4M14 15h4"/></svg>';
export const BELL = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3a6 6 0 0 0-6 6v4l-2 3h16l-2-3V9a6 6 0 0 0-6-6zm-2.5 15a2.5 2.5 0 0 0 5 0z"/></svg>';
export const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.7-4.9 4.5 1.4 6.5L12 16.9 6 20.2l1.4-6.5L2.5 9.2l6.6-.7z" fill="#2b2b31"/></svg>';
