/*
 * Pure HTML renderers for the public card. They take content and a little view
 * state and return an HTML string, so the same code runs on the server (first
 * paint, SEO) and in the browser (language switch, tabs, dashboard preview).
 * Every value from content goes through esc(), safeUrl() or safeImg().
 */
import type { Content, Lang } from '@/lib/types';
import { esc, linkHref, safeImg, safeUrl, spotifyTrackId } from '@/lib/links';
import { BELL, COIN, EMOTES, EQ, FEZ, GEAR, GIFTS, LANG_LABEL, NEWS, STAR, UI, VIEWS, svg } from './data';

export interface View {
  /** TikTok tab: links or gifts. */
  ttab: 'l' | 'g';
  /** Jawaker panel tab: links or emotes. */
  jtab: 'l' | 'e';
  /** Jawaker emote picker tab: emotes or messages. */
  etab: 'e' | 'm';
  /** Selected gift index. */
  sel: number;
  followed: boolean;
  coins: number;
}

export const initialView = (): View => ({ ttab: 'l', jtab: 'l', etab: 'e', sel: 5, followed: false, coins: 12500 });

let gid = 0;
const fmt = (n: number) => n.toLocaleString('en');
const t = (x: Record<Lang, string>, lang: Lang) => x[lang] || x.en;
const dirOf = (lang: Lang) => (lang === 'ar' ? 'rtl' : 'ltr');

export function avatar(S: Content): string {
  const g = 'ag' + ++gid;
  const p = safeImg(S.photo);
  return p
    ? `<img src="${esc(p)}" alt="">`
    : `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd1dc"/><stop offset="1" stop-color="#ffab6b"/></linearGradient></defs><rect width="100" height="100" fill="url(#${g})"/><circle cx="50" cy="40" r="18" fill="#fff" opacity=".92"/><path d="M16 96c3-22 18-32 34-32s31 10 34 32z" fill="#fff" opacity=".92"/></svg>`;
}

/** Seconds until local midnight, as hh:mm:ss (the Jawaker daily-gift timer). */
export function timer(now = new Date()): string {
  const m = new Date(now);
  m.setHours(24, 0, 0, 0);
  const s = Math.floor((m.getTime() - now.getTime()) / 1000);
  return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((x) => String(x).padStart(2, '0')).join(':');
}

const icon = (img: string | null, ic: string) => {
  const i = safeImg(img);
  return i ? `<img src="${esc(i)}" alt="">` : svg(ic);
};

/** Link attributes: external links open in a new tab; every link carries its id for tap stats. */
const go = (href: string, id: string) =>
  `href="${esc(href)}" data-go="${esc(id)}"${/^https?:/.test(href) ? ' target="_blank" rel="noopener noreferrer"' : ''}`;

export const linksHTML = (S: Content, lang: Lang) =>
  `<nav class="links">${S.links
    .filter((l) => l.on)
    .map(
      (l) =>
        `<a class="lk" ${go(linkHref(l), l.id)}><span class="ic">${icon(l.img, l.ic)}</span><span class="lt">${esc(t(l.t, lang))}${
          l.kind !== 'url' ? `<small dir="ltr">${esc(l.v)}</small>` : ''
        }</span><span class="ch" aria-hidden="true">›</span></a>`,
    )
    .join('')}</nav>`;

export const lsHTML = (lang: Lang) =>
  `<div class="ls" role="group" aria-label="Language">${(Object.entries(LANG_LABEL) as [Lang, string][])
    .map(([k, v]) => `<button type="button" data-pl="${k}" aria-pressed="${k === lang}" lang="${k}">${v}</button>`)
    .join('')}</div>`;

const moneyOn = (S: Content) => S.money.filter((m) => m.on && safeUrl(m.url) !== '#');

function lobbyHTML(S: Content, lang: Lang, v: View): string {
  const u = UI[lang];
  const jwl = S.links.find((l) => l.id === 'jw' && l.on);
  const jh = jwl ? linkHref(jwl) : '#';
  const money = moneyOn(S);
  const emotes = `<div class="etabs"><button type="button" data-etab="e" aria-pressed="${v.etab === 'e'}">${esc(u.emotes)}</button><button type="button" data-etab="m" aria-pressed="${v.etab === 'm'}">${esc(u.msgs)}</button></div>
${
  v.etab === 'e'
    ? `<div class="eg">${EMOTES.map(([e, w, c]) => `<button type="button" class="et" data-stk="${e}" data-w="${w}" data-c="${c || ''}" aria-label="${e}">${e}${w ? `<small class="${c || ''}">${w}</small>` : ''}</button>`).join('')}</div>`
    : `<div class="qm">${u.qm.map((q) => `<button type="button" data-qm="${esc(q)}">${esc(q)}</button>`).join('')}</div>`
}`;
  return `<div class="jtop"><span class="jic">${GEAR}</span><span class="jic">${NEWS}</span><span class="jic"><em>5</em>${BELL}</span>${lsHTML(lang)}</div>
<div class="hrow"><div class="cap"><span class="mini">${avatar(S)}</span><span><b>${esc(t(S.name, lang))}</b><span class="xp" dir="ltr"><i>57</i><span></span></span></span></div><span class="pill" dir="ltr">${COIN}<span data-coins>${fmt(v.coins)}</span></span><span class="pill" dir="ltr">${FEZ}22</span></div>
<div class="rcs"><button type="button" class="rc" data-chest><span class="rr"><span>⏰</span></span><b data-timer dir="ltr">${timer()}</b></button><button type="button" class="rc" data-chest><span class="rr"><span>🎁</span></span><b>${esc(u.daily)}</b></button><button type="button" class="rc" data-chest><span class="rr"><span>🧰</span></span><b>0</b></button><button type="button" class="rc" data-emo="🏆"><span class="rr"><span>🏆</span></span><b>${esc(u.top)}</b></button></div>
<div class="car" data-car>
 <a class="slide promo" ${go(jh, 'jw')}><span class="spark" style="left:12%;top:22%">✦</span><span class="spark" style="right:14%;top:30%;animation-delay:-.8s">✦</span><span class="spark" style="left:24%;bottom:18%;animation-delay:-.4s">✧</span><div class="fan">${['♠', '♥', '♦', '♣'].map((s, i) => `<span style="--i:${i}">${s}</span>`).join('')}</div><b>${esc(u.promo)}</b><small>${esc(u.promoSub)}</small></a>
 <div class="slide promo pbio"><span class="mini big">${avatar(S)}</span><b>${esc(u.bio)}</b><small>${esc(t(S.bio, lang))}</small><small dir="ltr" class="hdl">${esc(S.handle)}</small></div>
 <button type="button" class="slide promo pgift" data-chest><span class="spark" style="left:16%;top:26%">✦</span><span class="spark" style="right:18%;top:20%;animation-delay:-.6s">✦</span><i>🎁</i><b>${esc(u.daily)}</b><small dir="ltr" data-timer>${timer()}</small></button>
</div>
<div class="dots">${[0, 1, 2].map((i) => `<button type="button" data-slide="${i}" aria-label="Slide ${i + 1}" aria-pressed="${i === 0}"></button>`).join('')}</div>
<section class="game"><div class="gfan" aria-hidden="true"><span style="--r:-12deg" class="r">3<br>♥</span><span style="--r:0deg">2<br>♠</span><span style="--r:12deg" class="r">A<br>♥</span></div>
<div class="gtab"><span class="shield">${STAR}<small>57</small></span><h1>${esc(t(S.name, lang))}</h1></div>
<div class="gpanel"><div class="jtabs"><button type="button" data-jtab="l" aria-pressed="${v.jtab === 'l'}">🔗 ${esc(u.links)}</button><button type="button" data-jtab="e" aria-pressed="${v.jtab === 'e'}">😎 ${esc(u.emotes)}</button></div>
${v.jtab === 'l' ? linksHTML(S, lang) : emotes}
${
  money.length
    ? `<h2 class="gh">${esc(u.send)}</h2><div class="prize"><button type="button" class="parr" data-mc="-1" aria-label="${esc(u.prev)}">‹</button><div class="pcar" data-pcar>${money
        .map((m) => `<a class="pz" ${go(safeUrl(m.url), 'money-' + m.id)}><span class="pzi">${COIN}</span><small>${esc(u.via)}</small><b>${esc(m.n)}</b><span class="fee">${esc(u.fee)}</span></a>`)
        .join('')}</div><button type="button" class="parr" data-mc="1" aria-label="${esc(u.next)}">›</button></div>`
    : ''
}
</div></section>
<footer>ayawali.one · ${esc(u.made)}</footer>
<nav class="bnav"><button type="button" data-nav="prize"><i>🎁</i>${esc(u.store)}</button><a ${go(jh, 'jw')}><i>🃏</i>${esc(u.games)}</a><button type="button" class="home" data-nav="top"><i>👑</i>${esc(u.home)}</button><button type="button" data-nav="l"><i>🔗</i>${esc(u.links)}</button><button type="button" data-nav="e"><em>13</em><i>😎</i>${esc(u.emotes)}</button></nav>`;
}

function tiktokHTML(S: Content, lang: Lang, v: View): string {
  const u = UI[lang];
  const L = S.links.filter((l) => l.on);
  const tt = S.links.find((l) => l.id === 'tt' && l.on);
  const grid =
    v.ttab === 'l'
      ? `<div class="tgrid">${L.map(
          (l, i) =>
            `<a class="tile" ${go(linkHref(l), l.id)} style="--h:${(i * 37 + 330) % 360}">${i < 2 ? `<em class="tpin">📌</em>` : ''}<span class="tic">${icon(l.img, l.ic)}</span><b>${esc(t(l.t, lang))}</b>${
              l.kind !== 'url' ? `<small dir="ltr">${esc(l.v)}</small>` : ''
            }<span class="vw2" dir="ltr">▷ ${VIEWS[i % VIEWS.length]}</span></a>`,
        ).join('')}</div>`
      : `<div class="tgrid">${GIFTS.map(
          (g, i) =>
            `<button type="button" class="tile gtile" data-gpick="${i}" aria-pressed="${i === v.sel}" style="--h:${(i * 45 + 300) % 360}"><i>${g.e}</i><b>${esc(g.n[lang])}</b><span class="vw2" dir="ltr">🪙 ${fmt(g.c)}</span><span class="tsend">${esc(u.sendg)}</span></button>`,
        ).join('')}</div><p class="tnote">${esc(u.giftsSub)}</p>`;
  return `<div class="tp">
<div class="tbar"><span class="tlv">${esc(u.live)}</span><b dir="ltr">${esc(S.handle)} ▾</b>${lsHTML(lang)}</div>
<div class="tav"><div class="pic">${avatar(S)}</div></div>
<h1 class="tname">${esc(t(S.name, lang))}</h1>
<div class="tstats">${S.tts.map((n, i) => `<div><b dir="ltr">${esc(n)}</b><span>${esc(u.st[i])}</span></div>`).join('')}</div>
<div class="tbtns"><button type="button" class="tf${v.followed ? ' on' : ''}" data-follow>${esc(v.followed ? u.followingB : u.follow)}</button>${
    tt ? `<a class="tm" ${go(linkHref(tt), 'tt')}>${esc(u.message)}</a>` : `<button type="button" class="tm" data-share>${esc(u.share)}</button>`
  }<button type="button" class="tm sq" data-ttab="g" aria-label="${esc(u.tg)}">🎁</button></div>
<p class="tbio">${esc(t(S.bio, lang))}</p>
<div class="ttabs" role="tablist"><button type="button" role="tab" data-ttab="l" aria-selected="${v.ttab === 'l'}">${svg('cards')} ${esc(u.tl)}</button><button type="button" role="tab" data-ttab="g" aria-selected="${v.ttab === 'g'}">🎁 ${esc(u.tg)}</button></div>
${grid}
</div>`;
}

function anthemHTML(S: Content, lang: Lang): string {
  const u = UI[lang];
  const id = spotifyTrackId(S.song.url);
  const head = `<div class="ah">${svg('note')}${esc(u.anthem)}</div>`;
  if (id) {
    // Spotify's own player: plays the preview (or the full song for signed-in listeners).
    return `<div class="anth">${head}<iframe class="spf" title="${esc(S.song.title || 'Spotify')}" src="https://open.spotify.com/embed/track/${id}?utm_source=generator&amp;theme=0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe></div>`;
  }
  const cov = safeImg(S.song.img);
  const open = safeUrl(S.song.url);
  return `<div class="anth">${head}<div class="arow"><div class="cov">${cov ? `<img src="${esc(cov)}" alt="">` : svg('note')}</div><div class="ati"><b>${esc(S.song.title)}</b><span>${esc(S.song.artist)}</span></div></div>${
    open !== '#' ? `<a class="osp" ${go(open, 'song')}>${esc(u.openSp)}</a>` : ''
  }</div>`;
}

/** The whole public card for one language. */
export function card(S: Content, lang: Lang, v: View): string {
  const u = UI[lang];
  const th = S.theme;
  const bg = safeImg(S.bg);
  const money = moneyOn(S)
    .map((m) => `<a class="mo m-${m.id}" ${go(safeUrl(m.url), 'money-' + m.id)}><span class="ic">${svg('send')}</span><span><small>${esc(u.via)}</small><b>${esc(m.n)}</b></span></a>`)
    .join('');
  const mon = money ? `<section class="mon"><h2>${esc(u.send)}</h2><p>${esc(u.sendSub)}</p><div class="mg">${money}</div></section>` : '';
  const foot = `<footer>ayawali.one · ${esc(u.made)}</footer>`;
  const deco =
    th === 'sp'
      ? `<div class="eq" aria-hidden="true">${EQ.map((d, i) => `<i style="animation-duration:${d}s;animation-delay:-${(i * 0.17).toFixed(2)}s"></i>`).join('')}</div>`
      : '';
  const who = `<header class="who"><div class="av">${deco}<div class="ring"><div class="pic">${avatar(S)}</div></div></div><h1>${esc(t(S.name, lang))}</h1><p class="hd" dir="ltr">${esc(S.handle)}</p><p class="bio">${esc(t(S.bio, lang))}</p></header>`;
  const post =
    th === 'ig'
      ? `<div class="hl">${S.hl
          .map(
            (h, i) =>
              `<button type="button" class="hb" data-hl="${i}"><span class="hc"><span class="hi" style="--h:${i * 70 + 10}">${icon(h.img, h.ic)}</span></span><span>${esc(t(h.t, lang))}</span></button>`,
          )
          .join('')}</div>`
      : th === 'sp'
        ? anthemHTML(S, lang)
        : '';
  const body =
    th === 'tt'
      ? `${tiktokHTML(S, lang, v)}${mon}${foot}`
      : th === 'jw'
        ? lobbyHTML(S, lang, v)
        : `<div class="hero"><div class="hrow">${lsHTML(lang)}</div>${who}${post}</div>${linksHTML(S, lang)}${mon}${foot}`;
  return `<div class="pg t-${th}${bg ? ' hasbg' : ''}" lang="${lang}" dir="${dirOf(lang)}"${bg ? ` style="--bgimg:url('${esc(bg)}')"` : ''}><div class="col">${body}</div></div>`;
}

/** The IG story viewer for highlight k. */
export function storyHTML(S: Content, lang: Lang, k: number): string {
  const u = UI[lang];
  const h = S.hl[k];
  if (!h) return '';
  const link = safeUrl(h.url);
  return `<div class="sv" dir="${dirOf(lang)}"><div class="bars" dir="ltr">${S.hl.map((_, j) => `<i><b class="${j < k ? 'done' : j === k ? 'run' : ''}"></b></i>`).join('')}</div><div class="shead"><span class="mini">${avatar(S)}</span><span>${esc(t(h.t, lang))}</span><button type="button" class="sx" data-sx aria-label="${esc(u.close)}">×</button></div><div class="simg" style="--h:${k * 70 + 10}">${icon(h.img, h.ic)}</div><p class="stitle">${esc(t(h.t, lang))}</p>${
    link !== '#' ? `<a class="slink" ${go(link, 'hl-' + h.id)}>${esc(u.seeMore)}</a>` : ''
  }<button type="button" class="snav prev" data-sn="-1" aria-label="${esc(u.prev)}"></button><button type="button" class="snav next" data-sn="1" aria-label="${esc(u.next)}"></button></div>`;
}
