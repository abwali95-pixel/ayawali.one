/*
 * Makes a rendered card interactive: language buttons, tabs, gifts, emotes,
 * highlights, carousels and link-tap tracking. Used by the public page and by
 * the dashboard's live preview (where links do not navigate).
 */
import type { Content, Lang } from '@/lib/types';
import { LANGS } from '@/lib/types';
import { UI } from './data';
import { card, initialView, timer, type View } from './render';
import { createFx, toast } from './effects';

export interface CardOptions {
  content: () => Content;
  lang: Lang;
  /** Dashboard preview: links show a note instead of opening. */
  preview?: boolean;
  onLang?: (lang: Lang) => void;
  /** Called with a link id when a visitor taps a link. */
  onTap?: (id: string) => void;
}

const reduce = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt = (n: number) => n.toLocaleString('en');

export function mountCard(root: HTMLElement, opts: CardOptions) {
  let lang = opts.lang;
  const v: View = initialView();
  const motion = () => opts.content().anim && !reduce();
  const fx = createFx({ content: opts.content, motion });
  const pg = () => root.querySelector<HTMLElement>('.pg');

  const paint = () => {
    root.innerHTML = card(opts.content(), lang, v);
    document.body.classList.toggle('noanim', !opts.content().anim);
  };

  const at = (e: MouseEvent, b: Element): [number, number] => {
    const r = b.getBoundingClientRect();
    return [e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2];
  };

  const dots = (c: HTMLElement, i?: number) => {
    if (i === undefined) i = Math.round(Math.abs(c.scrollLeft) / c.clientWidth);
    c.parentElement?.querySelectorAll<HTMLElement>('[data-slide]').forEach((x) => x.setAttribute('aria-pressed', String(Number(x.dataset.slide) === i)));
  };
  const goSlide = (c: HTMLElement | null, i: number) => {
    if (!c) return;
    const n = c.children.length;
    i = (i + n) % n;
    const rtl = c.closest('[dir=rtl]');
    c.scrollTo({ left: i * c.clientWidth * (rtl ? -1 : 1), behavior: motion() ? 'smooth' : 'auto' });
    dots(c, i);
  };

  const onPointer = (e: PointerEvent) => {
    const b = (e.target as Element).closest('.lk,.mo,.pic');
    const p = b?.closest('.pg');
    if (!b || !p) return;
    const k = (p.className.match(/t-(\w+)/) || [])[1];
    fx.burst(e.clientX, e.clientY, k);
  };

  const onClick = (e: MouseEvent) => {
    const b = (e.target as Element).closest<HTMLElement>('button,a');
    if (!b) return;
    const d = b.dataset;
    const u = UI[lang];
    if (d.go !== undefined) {
      const href = b.getAttribute('href') || '#';
      if (href === '#') {
        e.preventDefault();
        toast('This link is not set yet');
        return;
      }
      if (opts.preview) {
        e.preventDefault();
        toast('Opens ' + href);
        return;
      }
      opts.onTap?.(d.go);
      return;
    }
    if (d.pl && (LANGS as readonly string[]).includes(d.pl)) {
      lang = d.pl as Lang;
      opts.onLang?.(lang);
      paint();
      return;
    }
    if (d.gpick) {
      const i = Number(d.gpick);
      if (b.getAttribute('aria-pressed') === 'true') fx.sendGift(i, lang, b);
      else {
        v.sel = i;
        pg()?.querySelectorAll('[data-gpick]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      }
      return;
    }
    if (d.hl) return fx.story(Number(d.hl), lang);
    if (d.etab) {
      v.etab = d.etab === 'm' ? 'm' : 'e';
      return paint();
    }
    if (d.stk) return fx.sticker(d.stk, d.w || '', d.c || '');
    if (d.qm) return fx.sticker('💬', d.qm, '');
    if (b.hasAttribute('data-chest')) {
      const [x, y] = at(e, b);
      fx.burst(x, y, 'jw');
      v.coins += 500;
      root.querySelectorAll('[data-coins]').forEach((n) => (n.textContent = fmt(v.coins)));
      return toast(u.won);
    }
    if (b.hasAttribute('data-follow')) {
      v.followed = !v.followed;
      b.textContent = v.followed ? u.followingB : u.follow;
      b.classList.toggle('on', v.followed);
      if (v.followed) {
        const [x, y] = at(e, b);
        fx.burst(x, y, 'tt');
      }
      return;
    }
    if (b.hasAttribute('data-share')) {
      const url = location.origin;
      if (navigator.share) navigator.share({ url }).catch(() => {});
      else navigator.clipboard?.writeText(url).then(() => toast(u.shared), () => {});
      return;
    }
    if (d.ttab) {
      v.ttab = d.ttab === 'g' ? 'g' : 'l';
      return paint();
    }
    if (d.slide) return goSlide(root.querySelector('[data-car]'), Number(d.slide));
    if (d.mc) {
      const c = root.querySelector<HTMLElement>('[data-pcar]');
      if (!c) return;
      const w = c.firstElementChild ? (c.firstElementChild as HTMLElement).offsetWidth + 12 : 200;
      c.scrollBy({ left: Number(d.mc) * w * (pg()?.dir === 'rtl' ? -1 : 1), behavior: motion() ? 'smooth' : 'auto' });
      return;
    }
    if (d.jtab) {
      v.jtab = d.jtab === 'e' ? 'e' : 'l';
      return paint();
    }
    if (d.nav) {
      const scroller: HTMLElement | Window = opts.preview ? (root.closest('.phone') as HTMLElement) || root : window;
      if (d.nav === 'top') scroller.scrollTo({ top: 0, behavior: motion() ? 'smooth' : 'auto' });
      else if (d.nav === 'prize') root.querySelector('.prize')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      else {
        v.jtab = d.nav === 'e' ? 'e' : 'l';
        paint();
        root.querySelector('.game')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }
    if (d.emo) {
      const [x, y] = at(e, b);
      fx.burst(x, y, 'emo', d.emo);
    }
  };

  const onScroll = (e: Event) => {
    const c = e.target as HTMLElement;
    if (c?.matches?.('[data-car]')) dots(c);
  };

  root.addEventListener('pointerdown', onPointer);
  root.addEventListener('click', onClick);
  root.addEventListener('scroll', onScroll, true);
  // Story links live outside the card; count their taps too.
  const onDocClick = (e: MouseEvent) => {
    const a = (e.target as Element).closest<HTMLElement>('#story [data-go]');
    if (!a) return;
    if (opts.preview) {
      e.preventDefault();
      toast('Opens ' + a.getAttribute('href'));
    } else if (a.dataset.go) opts.onTap?.(a.dataset.go);
  };
  document.addEventListener('click', onDocClick);

  const live = (t: string) => opts.content().theme === t && motion() && !document.hidden;
  const tick = setInterval(() => root.querySelectorAll('[data-timer]').forEach((x) => (x.textContent = timer())), 1000);
  const slides = setInterval(() => {
    if (!live('jw')) return;
    const c = root.querySelector<HTMLElement>('[data-car]');
    if (!c || c.matches(':hover')) return;
    goSlide(c, Math.round(Math.abs(c.scrollLeft) / c.clientWidth) + 1);
  }, 4500);

  return {
    paint,
    setLang(l: Lang) {
      lang = l;
      paint();
    },
    get lang() {
      return lang;
    },
    destroy() {
      clearInterval(tick);
      clearInterval(slides);
      root.removeEventListener('pointerdown', onPointer);
      root.removeEventListener('click', onClick);
      root.removeEventListener('scroll', onScroll, true);
      document.removeEventListener('click', onDocClick);
      fx.closeGift();
    },
  };
}

