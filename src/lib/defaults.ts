import type { Content, LinkKind, SiteLink } from './types';

const lk = (id: string, ic: string, kind: LinkKind, v: string, en: string, ar: string, sv: string): SiteLink => ({
  id, ic, kind, v, img: null, on: true, t: { en, ar, sv },
});

/** Placeholder content shown until the admin saves their own. */
export function defaultContent(): Content {
  return {
    v: 2,
    theme: 'tt',
    anim: true,
    lang: 'en',
    handle: '@ayawali',
    photo: null,
    bg: null,
    name: { en: 'Aya Wali', ar: 'آية والي', sv: 'Aya Wali' },
    bio: {
      en: 'Hi! All my links in one place. Coffee, music and late-night card games.',
      ar: 'أهلاً! كل روابطي في مكان واحد. قهوة وموسيقى وألعاب ورق في آخر الليل.',
      sv: 'Hej! Alla mina länkar på ett ställe. Kaffe, musik och sena kvällar med kortspel.',
    },
    links: [
      lk('tt', 'video', 'url', 'https://www.tiktok.com/@ayawali', 'TikTok', 'تيك توك', 'TikTok'),
      lk('ig', 'camera', 'url', 'https://www.instagram.com/ayawali', 'Instagram', 'إنستغرام', 'Instagram'),
      lk('fb', 'people', 'url', 'https://www.facebook.com/ayawali', 'Facebook', 'فيسبوك', 'Facebook'),
      lk('sp', 'note', 'url', 'https://open.spotify.com/user/ayawali', 'Spotify', 'سبوتيفاي', 'Spotify'),
      lk('jw', 'cards', 'url', 'https://www.jawaker.com/', 'Jawaker', 'جواكر', 'Jawaker'),
      lk('sc', 'smile', 'url', 'https://www.snapchat.com/add/ayawali', 'Snapchat', 'سناب شات', 'Snapchat'),
      lk('ml', 'mail', 'mail', 'hello@ayawali.one', 'Email', 'البريد الإلكتروني', 'E-post'),
      lk('mb', 'phone', 'tel', '+46 70 555 01 23', 'Mobile', 'الجوال', 'Mobil'),
      lk('bz', 'work', 'tel', '+46 8 555 012 34', 'Business mobile', 'جوال العمل', 'Jobbmobil'),
      lk('x', 'quote', 'url', 'https://x.com/ayawali', 'X', 'إكس', 'X'),
    ],
    hl: [
      { id: 'h1', ic: 'plane', img: null, url: '', t: { en: 'Travel', ar: 'سفر', sv: 'Resor' } },
      { id: 'h2', ic: 'gift', img: null, url: '', t: { en: 'Birthday', ar: 'عيد ميلادي', sv: 'Födelsedag' } },
      { id: 'h3', ic: 'people', img: null, url: '', t: { en: 'Friends', ar: 'أصدقاء', sv: 'Vänner' } },
      { id: 'h4', ic: 'note', img: null, url: '', t: { en: 'Music', ar: 'موسيقى', sv: 'Musik' } },
    ],
    tts: ['312', '48.2K', '1.2M'],
    song: {
      title: 'Blinding Lights',
      artist: 'The Weeknd',
      url: 'https://open.spotify.com/track/0VjIjW4GlUZAMYd2vXMi3b',
      img: null,
    },
    money: [
      { id: 'pp', n: 'PayPal', url: 'https://www.paypal.me/', on: true },
      { id: 'wi', n: 'Wise', url: 'https://wise.com/pay/', on: true },
      { id: 'st', n: 'Stripe', url: 'https://buy.stripe.com/', on: true },
    ],
  };
}
