/*
 * Browser-only effects: particle bursts, emote stickers, the TikTok-style gift
 * banner and full-screen gift animation, the IG story viewer and toasts.
 * Everything checks motion() first, which is false when the admin turned
 * animations off or the visitor's device asks for reduced motion.
 */
import type { Content, Lang } from '@/lib/types';
import { esc } from '@/lib/links';
import { GIFTS, UI, type Gift } from './data';
import { avatar, storyHTML } from './render';

export interface FxHost {
  content(): Content;
  motion(): boolean;
}

const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s);

function fxLayer(): HTMLElement {
  let fx = $('#fx');
  if (!fx) {
    fx = document.createElement('div');
    fx.id = 'fx';
    fx.setAttribute('aria-hidden', 'true');
    document.body.append(fx);
  }
  return fx;
}

let toastTimer: ReturnType<typeof setTimeout> | undefined;
export function toast(msg: string, act?: { label: string; fn: () => void }) {
  let el = $('#toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.setAttribute('role', 'status');
    document.body.append(el);
  }
  const t = el;
  t.textContent = '';
  const s = document.createElement('span');
  s.textContent = msg;
  t.append(s);
  if (act) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = act.label;
    b.onclick = () => {
      act.fn();
      t.hidden = true;
    };
    t.append(b);
  }
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), act ? 5000 : 2600);
}

const SETS: Record<string, string[]> = { ig: ['♥', '♥', '♥'], tt: ['♥', '✦', '♥', '✧'], jw: ['coin', 'coin', 'coin', '✦'], sp: ['♪', '♫', '♪'] };

export function createFx(host: FxHost) {
  const motion = () => host.motion();

  const burst = (x: number, y: number, k: string, emo?: string) => {
    if (!motion()) return;
    const set = k === 'emo' && emo ? [emo] : SETS[k];
    if (!set) return;
    const fx = fxLayer();
    for (let i = 0; i < (k === 'emo' ? 7 : 10); i++) {
      const g = set[i % set.length];
      const s = document.createElement('span');
      s.className = 'pt ' + (g === 'coin' ? 'pc' : 'p-' + k);
      if (g !== 'coin') s.textContent = g;
      const a = ((-90 + Math.random() * 130 - 65) * Math.PI) / 180;
      const d = 70 + Math.random() * 100;
      s.style.cssText = `left:${x}px;top:${y}px;--dx:${(Math.cos(a) * d).toFixed(0)}px;--dy:${(Math.sin(a) * d).toFixed(0)}px;--r:${(Math.random() * 90 - 45).toFixed(0)}deg;animation-delay:${i * 25}ms`;
      s.addEventListener('animationend', () => s.remove());
      fx.append(s);
    }
  };

  const burstCenter = (e: string) => {
    if (!motion()) return;
    const fx = fxLayer();
    for (let k = 0; k < 14; k++) {
      const s = document.createElement('span');
      s.className = 'pt';
      s.textContent = e;
      s.style.cssText = `left:${innerWidth * (0.15 + Math.random() * 0.7)}px;top:${innerHeight + 20}px;--dx:${(Math.random() * 80 - 40).toFixed(0)}px;--dy:${-(innerHeight * (0.5 + Math.random() * 0.4)).toFixed(0)}px;--r:${(Math.random() * 60 - 30).toFixed(0)}deg;animation-duration:2.2s;animation-delay:${k * 60}ms;font-size:${28 + Math.random() * 24}px`;
      s.addEventListener('animationend', () => s.remove());
      fx.append(s);
    }
  };

  const sticker = (e: string, w: string, c: string) => {
    if (!motion()) {
      toast(e + (w ? ' ' + w : ''));
      return;
    }
    document.querySelectorAll('.sticker').forEach((n) => n.remove());
    const d = document.createElement('div');
    d.className = 'sticker';
    const a = document.createElement('div');
    a.textContent = e;
    d.append(a);
    if (w) {
      const b = document.createElement('b');
      b.textContent = w;
      if (c === 'r') b.style.background = '#e53935';
      if (c === 'g') b.style.background = '#2fa13a';
      d.append(b);
    }
    d.addEventListener('animationend', (ev) => {
      if (ev.target === d) d.remove();
    });
    document.body.append(d);
  };

  /* ---------- TikTok-style gifts ---------- */
  let raf = 0;
  let combo: { g: Gift | null; n: number; t?: ReturnType<typeof setTimeout> } = { g: null, n: 0 };

  const banner = (g: Gift, lang: Lang) => {
    const u = UI[lang];
    let el = $('#gbn');
    if (el && combo.g === g) combo.n++;
    else {
      el?.remove();
      clearTimeout(combo.t);
      combo = { g, n: 1 };
      el = document.createElement('div');
      el.id = 'gbn';
      el.dir = lang === 'ar' ? 'rtl' : 'ltr';
      el.innerHTML = `<span class="gbp"><span class="mini">${avatar(host.content())}</span><span class="gbt"><b>${esc(u.you)}</b><small>${esc(u.sent)} ${esc(g.n[lang])}</small></span><i>${g.e}</i></span><span class="gbx" dir="ltr">x<span>1</span></span>`;
      document.body.append(el);
    }
    const box = el;
    const x = box.querySelector('.gbx') as HTMLElement;
    (x.lastElementChild as HTMLElement).textContent = String(combo.n);
    x.classList.remove('bump');
    void x.offsetWidth;
    x.classList.add('bump');
    clearTimeout(combo.t);
    combo.t = setTimeout(() => {
      box.classList.add('gone');
      setTimeout(() => box.remove(), 400);
      combo = { g: null, n: 0 };
    }, 3200);
  };

  const closeGift = () => {
    const o = $('#gfx');
    if (!o) return;
    cancelAnimationFrame(raf);
    o.classList.add('out');
    setTimeout(() => o.remove(), 450);
  };

  type Particle = {
    k: string; x: number; y: number; vx: number; vy: number; s: number; c: string; l: number; age?: number;
    ch?: string; gr?: number; dr?: number; wb?: number; v?: number; ro?: number; vr?: number; r?: number; a?: number; w?: number;
  };

  const playGift = (g: Gift, lang: Lang) => {
    const old = $('#gfx');
    if (old) {
      cancelAnimationFrame(raf);
      old.remove();
    }
    const o = document.createElement('div');
    o.id = 'gfx';
    o.setAttribute('role', 'dialog');
    o.setAttribute('aria-label', g.n[lang]);
    o.style.setProperty('--g1', g.bg[0]);
    o.style.setProperty('--g2', g.bg[1]);
    o.innerHTML = `${g.mv === 'roar' ? '<div class="rays"></div>' : ''}<canvas></canvas>${g.mv === 'orbit' ? '<div class="orb"><span>🪐</span><span>🌍</span><span>🌙</span><span>⭐</span></div>' : ''}<div class="gbig mv-${g.mv}">${g.e}</div>`;
    o.addEventListener('click', closeGift);
    document.body.append(o);
    if (!motion()) {
      setTimeout(closeGift, 1800);
      return;
    }
    const cv = o.querySelector('canvas') as HTMLCanvasElement;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    const w = innerWidth, h = innerHeight;
    cv.width = w * dpr;
    cv.height = h * dpr;
    ctx.scale(dpr, dpr);
    const Pt: Particle[] = [];
    const R = Math.random;
    const t0 = performance.now();
    let shot = 0;
    if (g.fx === 'galaxy')
      for (let i = 0; i < 420; i++) {
        const r = 20 + Math.pow(R(), 0.7) * Math.max(w, h) * 0.6;
        Pt.push({ k: 'g', x: 0, y: 0, vx: 0, vy: 0, r, a: R() * 6.28, w: (0.004 + 0.6 / r) * (R() > 0.1 ? 1 : -1), s: R() * 2 + 0.5, c: ['#fff', '#c9b3ff', '#8fe9ff', '#ffd6f5'][i % 4], l: 9 });
      }
    const spawn = (t: number) => {
      const f = g.fx;
      if (f === 'hearts') for (let i = 0; i < 3; i++) Pt.push({ k: 't', ch: '♥', x: R() * w, y: h + 20, vx: R() - 0.5, vy: -2 - R() * 4, s: 16 + R() * 30, c: ['#ff3b6b', '#ff8fb1', '#fff'][i], l: 4 });
      if (f === 'fireworks' && shot < 8 && t > shot * 0.4) {
        shot++;
        const cx = w * (0.2 + R() * 0.6), cy = h * (0.15 + R() * 0.35), hue = R() * 360;
        for (let i = 0; i < 80; i++) {
          const a = R() * 6.28, sp = 1.5 + R() * 5;
          Pt.push({ k: 'c', x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, gr: 0.05, dr: 0.985, s: 2.2, c: `hsl(${(hue + R() * 40).toFixed(0)} 100% 65%)`, l: 1.8 });
        }
      }
      if (f === 'speed') for (let i = 0; i < 4; i++) Pt.push({ k: 'l', x: w + 20, y: R() * h, vx: -(18 + R() * 24), vy: 0, s: 40 + R() * 80, c: '#ffffffaa', l: 2 });
      if (f === 'bubbles') for (let i = 0; i < 2; i++) Pt.push({ k: 'o', x: R() * w, y: h + 20, vx: 0, vy: -1 - R() * 2.5, s: 4 + R() * 16, c: '#bfe9ffcc', l: 5, wb: R() * 6 });
      if (f === 'stars') for (let i = 0; i < 4; i++) Pt.push({ k: 'l', x: R() * w, y: -20, vx: 0, vy: 10 + R() * 16, s: 20 + R() * 50, c: ['#fff', '#ffe58a', '#9fc4ff'][i % 3], l: 2, v: 1 });
      if (f === 'confetti') for (let i = 0; i < 5; i++) Pt.push({ k: 'r', x: R() * w, y: -20, vx: R() * 2 - 1, vy: 2 + R() * 4, s: 6 + R() * 8, c: ['#ffd23f', '#ff9f1a', '#fff', '#ff5c5c'][i % 4], l: 5, ro: R() * 6, vr: R() * 0.3 - 0.15 });
    };
    const loop = (now: number) => {
      const t = (now - t0) / 1000;
      ctx.clearRect(0, 0, w, h);
      if (t < 2.9) spawn(t);
      for (let i = Pt.length - 1; i >= 0; i--) {
        const p = Pt[i];
        p.age = (p.age || 0) + 1 / 60;
        if (p.age > p.l || p.y < -200 || p.y > h + 200 || p.x < -300) {
          Pt.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, Math.min(1, 1 - p.age / p.l)) * (t > 3.3 ? Math.max(0, (3.8 - t) / 0.5) : 1);
        if (p.k === 'g') {
          p.a = (p.a || 0) + (p.w || 0);
          ctx.fillStyle = p.c;
          ctx.fillRect(w / 2 + Math.cos(p.a) * (p.r || 0), h / 2 + Math.sin(p.a) * (p.r || 0) * 0.5, p.s, p.s);
          continue;
        }
        p.vy += p.gr || 0;
        if (p.dr) {
          p.vx *= p.dr;
          p.vy *= p.dr;
        }
        p.x += p.vx + (p.wb ? Math.sin(p.age * 3 + p.wb) * 0.8 : 0);
        p.y += p.vy;
        ctx.fillStyle = p.c;
        ctx.strokeStyle = p.c;
        if (p.k === 't') {
          ctx.font = `${p.s}px sans-serif`;
          ctx.fillText(p.ch || '', p.x, p.y);
        } else if (p.k === 'c') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.s, 0, 6.28);
          ctx.fill();
        } else if (p.k === 'l') {
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          if (p.v) ctx.lineTo(p.x, p.y - p.s);
          else ctx.lineTo(p.x + p.s, p.y);
          ctx.stroke();
        } else if (p.k === 'o') {
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.s, 0, 6.28);
          ctx.stroke();
        } else if (p.k === 'r') {
          p.ro = (p.ro || 0) + (p.vr || 0);
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.ro);
          ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
      if (t < 3.8) raf = requestAnimationFrame(loop);
      else closeGift();
    };
    raf = requestAnimationFrame(loop);
  };

  /** Sends gift i: small gifts float up, big ones play full screen. Repeats build a combo. */
  const sendGift = (i: number, lang: Lang, from?: Element) => {
    const g = GIFTS[i];
    if (!g) return;
    banner(g, lang);
    if (g.c < 1000) {
      if (from) {
        const r = from.getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height / 2, 'emo', g.e);
      }
      if (!$('#gfx')) burstCenter(g.e);
    } else if (!$('#gfx') || combo.n === 1) playGift(g, lang);
  };

  /* ---------- IG story viewer ---------- */
  const story = (start: number, lang: Lang) => {
    $('#story')?.remove();
    const o = document.createElement('div');
    o.id = 'story';
    o.setAttribute('role', 'dialog');
    o.setAttribute('aria-modal', 'true');
    o.setAttribute('aria-label', 'Highlight');
    let k = start;
    const opener = document.activeElement as HTMLElement | null;
    const shut = () => {
      o.remove();
      removeEventListener('keydown', key);
      opener?.focus?.();
    };
    const show = () => {
      const S = host.content();
      if (!S.hl[k]) {
        shut();
        return;
      }
      o.innerHTML = storyHTML(S, lang, k);
      const run = o.querySelector('.run');
      run?.addEventListener('animationend', () => {
        k++;
        show();
      });
      (o.querySelector('[data-sx]') as HTMLElement | null)?.focus();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') shut();
      else if (e.key === 'ArrowRight') {
        k++;
        show();
      } else if (e.key === 'ArrowLeft') {
        k = Math.max(0, k - 1);
        show();
      }
    };
    o.addEventListener('click', (e) => {
      const b = (e.target as Element).closest('[data-sn],[data-sx]') as HTMLElement | null;
      if (e.target === o || b?.hasAttribute('data-sx')) {
        shut();
        return;
      }
      if (b) {
        k = Math.max(0, k + Number(b.dataset.sn));
        show();
      }
    });
    addEventListener('keydown', key);
    document.body.append(o);
    show();
  };

  return { burst, sticker, sendGift, story, closeGift };
}
