/*
 * The admin dashboard: the editor (every text, image and link), the live
 * preview and the Stats view. Changes stay in the browser until "Save changes"
 * sends them to PUT /api/content.
 */
import type { Content, Lang, SiteLink, ThemeId } from '@/lib/types';
import { LANGS, THEME_IDS } from '@/lib/types';
import { defaultContent } from '@/lib/defaults';
import { esc, safeImg } from '@/lib/links';
import type { DaySummary } from '@/lib/stats';
import { LANG_LABEL, LANG_NAME, THEMES, svg } from './data';
import { avatar } from './render';
import { mountCard } from './controller';
import { toast } from './effects';

type ListName = 'links' | 'hl';
const KIND: Record<SiteLink['kind'], string> = { url: 'Link', mail: 'Email', tel: 'Phone' };

const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s);
const fmt = (n: number) => n.toLocaleString('en');
const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));

/** Shrinks big photos before upload so pages stay fast. GIFs are sent as they are. */
async function shrink(file: File): Promise<Blob> {
  if (file.type === 'image/gif' || typeof createImageBitmap !== 'function') return file;
  try {
    const bmp = await createImageBitmap(file);
    const max = 1600;
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    if (k === 1 && file.size < 1.5e6) return file;
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k);
    c.height = Math.round(bmp.height * k);
    c.getContext('2d')?.drawImage(bmp, 0, 0, c.width, c.height);
    const out = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/webp', 0.86));
    return out && out.size < file.size ? out : file;
  } catch {
    return file;
  }
}

async function upload(file: File): Promise<string> {
  const fd = new FormData();
  fd.append('file', await shrink(file), file.name);
  const r = await fetch('/api/upload', { method: 'POST', body: fd });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || typeof j.url !== 'string') throw new Error(j.error || 'Upload failed');
  return j.url;
}

export function mountDashboard(initial: Content) {
  let S: Content = clone(initial);
  let saved = JSON.stringify(S);
  let edLang: Lang = 'en';
  let view: 'dashboard' | 'stats' = 'dashboard';
  let armed = false;
  let range = 30;
  let rows: DaySummary[] | null = null;
  let rowsFor = 0;

  const pv = $('#pv')!;
  const preview = mountCard(pv, {
    content: () => S,
    lang: edLang,
    preview: true,
    onLang: (l) => {
      edLang = l;
      ed();
      $('#pvl')!.textContent = LANG_NAME[edLang];
    },
  });

  const find = <K extends ListName>(list: K, id: string) => (S[list] as { id: string }[]).find((x) => x.id === id) as Content[K][number] | undefined;

  const status = () => {
    const s = $('#st');
    if (s) s.textContent = JSON.stringify(S) === saved ? 'All changes saved' : 'Unsaved changes';
  };
  const paint = () => {
    preview.setLang(edLang);
    $('#pvl')!.textContent = LANG_NAME[edLang];
    status();
  };

  const row = (list: ListName, x: { id: string; img: string | null; ic: string; on?: boolean }, i: number, n: number, inner: string) => {
    const im = safeImg(x.img);
    return `<li class="${x.on === false ? 'off' : ''}">
 <label class="th sm" title="Upload image">${im ? `<img src="${esc(im)}" alt="">` : svg(x.ic)}<input type="file" accept="image/png,image/jpeg,image/gif,image/webp" id="${list}-img-${x.id}" class="vh" aria-label="Upload image"></label>
 <div class="lf">${inner}</div>
 <div class="la">${x.on !== undefined ? `<label class="sw" title="Show on page"><input type="checkbox" id="${list}-on-${x.id}"${x.on ? ' checked' : ''} aria-label="Show on page"><span></span></label>` : ''}
 ${im ? `<button type="button" class="ib" data-act="rm-img" data-list="${list}" data-id="${x.id}" aria-label="Use built-in icon" title="Use built-in icon">⟲</button>` : ''}
 <button type="button" class="ib" data-act="up" data-list="${list}" data-id="${x.id}"${i ? '' : ' disabled'} aria-label="Move up">↑</button>
 <button type="button" class="ib" data-act="down" data-list="${list}" data-id="${x.id}"${i < n - 1 ? '' : ' disabled'} aria-label="Move down">↓</button>
 <button type="button" class="ib" data-act="del" data-list="${list}" data-id="${x.id}" aria-label="Delete">×</button></div></li>`;
  };

  const ed = () => {
    const dir = edLang === 'ar' ? 'rtl' : 'ltr';
    const ln = LANG_LABEL[edLang];
    const segs = `<div class="segs" role="group" aria-label="Language you are editing">${LANGS.map((k) => `<button type="button" data-el="${k}" aria-pressed="${k === edLang}">${LANG_LABEL[k]}</button>`).join('')}</div>`;
    const bg = safeImg(S.bg);
    const cov = safeImg(S.song.img);
    $('#ed')!.innerHTML = `
<section class="box"><div class="bh"><h2>Profile</h2>${segs}</div>
<div class="ups">
 <div class="upl"><div class="th round">${avatar(S)}</div><div><b>Profile photo</b><div class="row"><label class="btn">Upload<input type="file" accept="image/png,image/jpeg,image/gif,image/webp" id="f-photo"></label>${S.photo ? '<button type="button" class="btn ghost" data-act="rm-photo">Remove</button>' : ''}</div></div></div>
 <div class="upl"><div class="th"${bg ? ` style="background:url('${esc(bg)}') center/cover"` : ''}></div><div><b>Background image</b><div class="row"><label class="btn">Upload<input type="file" accept="image/png,image/jpeg,image/gif,image/webp" id="f-bg"></label>${S.bg ? '<button type="button" class="btn ghost" data-act="rm-bg">Remove</button>' : ''}</div></div></div>
</div>
<label class="fl">Name <small>${ln}</small><input id="f-name" dir="${dir}" value="${esc(S.name[edLang])}" maxlength="120"></label>
<label class="fl">Handle<input id="f-handle" value="${esc(S.handle)}" maxlength="120" dir="ltr"></label>
<label class="fl">Bio <small>${ln}</small><textarea id="f-bio" dir="${dir}" rows="3" maxlength="600">${esc(S.bio[edLang])}</textarea></label>
</section>
<section class="box"><div class="bh"><h2>Links</h2><span class="tag">${S.links.filter((l) => l.on).length} of ${S.links.length} shown</span></div>
<p class="muted" style="margin:0">The same links show in every theme. Switch one off to hide it, tap an icon to upload your own. Labels are in ${LANG_NAME[edLang]}.</p>
<ol class="lst">${S.links
      .map((l, i) =>
        row(
          'links',
          l,
          i,
          S.links.length,
          `<span class="kind">${
            l.custom
              ? `<select id="links-k-${l.id}" aria-label="Type">${(Object.keys(KIND) as SiteLink['kind'][]).map((k) => `<option value="${k}"${l.kind === k ? ' selected' : ''}>${KIND[k]}</option>`).join('')}</select>`
              : KIND[l.kind]
          }</span><input id="links-t-${l.id}" dir="${dir}" value="${esc(l.t[edLang])}" aria-label="Button text" maxlength="120"><input id="links-v-${l.id}" value="${esc(l.v)}" aria-label="${KIND[l.kind]}" type="${l.kind === 'mail' ? 'email' : l.kind === 'tel' ? 'tel' : 'url'}" dir="ltr" maxlength="500">`,
        ),
      )
      .join('')}</ol>
<div><button type="button" class="btn" data-act="add">Add link</button></div></section>
<section class="box"><div class="bh"><h2>Highlights</h2><span class="tag">IG theme</span></div>
<p class="muted" style="margin:0">Circles under the bio. Visitors tap one to open it full screen, like a story. Titles are in ${LANG_NAME[edLang]}.</p>
<ol class="lst">${S.hl.map((h, i) => row('hl', h, i, S.hl.length, `<input id="hl-t-${h.id}" dir="${dir}" value="${esc(h.t[edLang])}" aria-label="Highlight title" maxlength="120"><input id="hl-u-${h.id}" value="${esc(h.url)}" placeholder="Optional link, https://" aria-label="Optional link" type="url" dir="ltr" maxlength="500">`)).join('')}</ol>
<div><button type="button" class="btn" data-act="add-hl">Add highlight</button></div></section>
<section class="box"><div class="bh"><h2>Anthem</h2><span class="tag">Spotify theme</span></div>
<p class="muted" style="margin:0">Paste a Spotify song link (Share, then Copy song link). Spotify's own player shows it on the page. Title, artist and cover are used only if the link is not a Spotify song.</p>
<label class="fl">Spotify song link<input id="s-url" value="${esc(S.song.url)}" type="url" dir="ltr" placeholder="https://open.spotify.com/track/..." maxlength="500"></label>
<div class="upl"><label class="th" title="Upload cover" style="cursor:pointer">${cov ? `<img src="${esc(cov)}" alt="">` : svg('note')}<input type="file" accept="image/png,image/jpeg,image/gif,image/webp" id="s-img" class="vh" aria-label="Upload cover"></label><div style="flex:1;display:grid;gap:6px"><input id="s-title" value="${esc(S.song.title)}" aria-label="Song title" maxlength="120"><input id="s-artist" value="${esc(S.song.artist)}" aria-label="Artist" maxlength="120"></div></div>
</section>
<section class="box"><div class="bh"><h2>TikTok counters</h2><span class="tag">TikTok theme</span></div>
<p class="muted" style="margin:0">The three numbers under the name. Any text works, like 48.2K.</p>
<div class="ups">${['Following', 'Followers', 'Likes'].map((n, i) => `<label class="fl">${n}<input id="tts-${i}" value="${esc(S.tts[i])}" maxlength="12" dir="ltr"></label>`).join('')}</div>
</section>
<section class="box"><div class="bh"><h2>Send money</h2><span class="muted">Links only. No payment goes through the site.</span></div>
${S.money.map((m) => `<div class="mrow"><b>${esc(m.n)}</b><input id="m-u-${m.id}" value="${esc(m.url)}" aria-label="${esc(m.n)} link" type="url" dir="ltr" maxlength="500"><label class="sw"><input type="checkbox" id="m-on-${m.id}"${m.on ? ' checked' : ''} aria-label="Show ${esc(m.n)}"><span></span></label></div>`).join('')}
</section>
<section class="box"><div class="bh"><h2>Theme</h2></div>
<div class="tg" role="radiogroup" aria-label="Theme">${THEMES.map((th) => `<label class="tc${S.theme === th.id ? ' on' : ''}"><input type="radio" name="theme" value="${th.id}"${S.theme === th.id ? ' checked' : ''} class="vh"><span class="sws">${th.sw.map((c) => `<i style="background:${c}"></i>`).join('')}</span>${th.name}</label>`).join('')}</div>
<label class="fl">Default language for new visitors<select id="f-lang">${LANGS.map((l) => `<option value="${l}"${S.lang === l ? ' selected' : ''}>${LANG_NAME[l]}</option>`).join('')}</select></label>
<label class="tog"><span><b>Animations</b><small>Always off for visitors whose device asks for reduced motion.</small></span><span class="sw"><input type="checkbox" id="f-anim"${S.anim ? ' checked' : ''}><span></span></span></label>
</section>
<div class="savebar"><button type="button" class="btn pri" data-act="save">Save changes</button><button type="button" class="btn ghost" data-act="revert">Undo unsaved changes</button><button type="button" class="btn ghost" data-act="reset">Reset to placeholders</button><span id="st" class="muted"></span></div>`;
    status();
  };

  /* ---------- stats ---------- */
  const dayLabel = (d: string) => new Date(d + 'T12:00:00Z').toLocaleDateString('en', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const country = (() => {
    let names: Intl.DisplayNames | null = null;
    try {
      names = new Intl.DisplayNames(['en'], { type: 'region' });
    } catch {}
    return (c: string) => (c === '??' ? 'Unknown' : names?.of(c) || c);
  })();
  const linkName = (id: string) => {
    const l = S.links.find((x) => x.id === id);
    if (l) return l.t.en || l.v;
    if (id.startsWith('money-')) return S.money.find((m) => 'money-' + m.id === id)?.n || id;
    if (id.startsWith('hl-')) return 'Highlight: ' + (S.hl.find((h) => 'hl-' + h.id === id)?.t.en || 'removed');
    if (id === 'song') return 'Spotify song';
    return id + ' (removed)';
  };
  const sum = (a: DaySummary[], k: 'visits' | 'uniques') => a.reduce((s, x) => s + x[k], 0);
  const merge = (a: DaySummary[], k: 'taps' | 'src' | 'ctry' | 'lang' | 'dev') => {
    const out: Record<string, number> = {};
    for (const d of a) for (const [n, v] of Object.entries(d[k])) out[n] = (out[n] || 0) + v;
    return Object.entries(out).sort((x, y) => y[1] - x[1]);
  };
  const pct = (c: number, p: number) => {
    if (!p) return `<small>no data for the previous ${range} days</small>`;
    const x = Math.round(((c - p) / p) * 100);
    return `<small class="${x >= 0 ? 'gd' : 'bd'}"><em>${x >= 0 ? '▲' : '▼'} ${Math.abs(x)}%</em></small> <small>vs previous ${range} days</small>`;
  };
  const bars = (list: [string, number][], total: number, label: (k: string) => string) => {
    if (!list.length) return '<p class="empty">Nothing yet.</p>';
    const top = list.slice(0, 8);
    const rest = list.slice(8).reduce((s, x) => s + x[1], 0);
    if (rest) top.push(['Other', rest]);
    const max = Math.max(...top.map((x) => x[1]));
    return `<div class="brs">${top
      .map(([n, v]) => `<div class="brow"><span>${esc(n === 'Other' ? 'Other' : label(n))}</span><b>${fmt(v)}${total ? `<small>${Math.round((v / total) * 100)}%</small>` : ''}</b><span class="tr"><i style="width:${((v / max) * 100).toFixed(1)}%"></i></span></div>`)
      .join('')}</div>`;
  };

  let CH: { d: DaySummary[]; X: (i: number) => number; Y: (v: number) => number; pl: number; pr: number; W: number } | null = null;
  const draw = () => {
    const box = $('#ch');
    const sv = $('#chs');
    if (view !== 'stats' || !box || !sv || !box.clientWidth || !rows) return;
    const d = rows.slice(rows.length - range);
    const W = box.clientWidth, H = box.clientHeight, pl = 40, pr = 12, pt = 12, pb = 28;
    const max = Math.max(4, Math.ceil(Math.max(...d.map((x) => x.visits)) / 4) * 4);
    const X = (i: number) => pl + ((W - pl - pr) * i) / Math.max(1, d.length - 1);
    const Y = (v: number) => pt + (H - pt - pb) * (1 - v / max);
    const line = d.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(p.visits).toFixed(1)}`).join('');
    const ticks = [0, max / 2, max].map((t) => `<line x1="${pl}" x2="${W - pr}" y1="${Y(t)}" y2="${Y(t)}" stroke="var(--line)"/><text x="${pl - 8}" y="${Y(t) + 4}" text-anchor="end" font-size="12" fill="var(--sub)">${Math.round(t)}</text>`).join('');
    const xs = [0, Math.round((d.length - 1) / 3), Math.round(((d.length - 1) * 2) / 3), d.length - 1]
      .map((i, k) => `<text x="${X(i)}" y="${H - 8}" text-anchor="${k === 0 ? 'start' : k === 3 ? 'end' : 'middle'}" font-size="12" fill="var(--sub)">${dayLabel(d[i].date)}</text>`)
      .join('');
    sv.innerHTML = `${ticks}${xs}<path d="${line}L${X(d.length - 1)},${Y(0)}L${X(0)},${Y(0)}Z" fill="var(--acc)" opacity=".14"/><path d="${line}" fill="none" stroke="var(--acc)" stroke-width="2" stroke-linejoin="round"/><line id="cx" y1="${pt}" y2="${Y(0)}" stroke="var(--sub)" stroke-dasharray="3 3" visibility="hidden"/><circle id="cd" r="5" fill="var(--acc)" stroke="var(--panel)" stroke-width="2" visibility="hidden"/>`;
    CH = { d, X, Y, pl, pr, W };
  };

  const stats = async () => {
    $('#rgs')!.innerHTML = [7, 30, 90].map((r) => `<button type="button" data-rg="${r}" aria-pressed="${r === range}">${r} days</button>`).join('');
    if (!rows || rowsFor < range) {
      $('#sttl')!.textContent = 'Loading…';
      try {
        const r = await fetch('/api/stats?days=90', { cache: 'no-store' });
        if (r.status === 401) {
          location.reload();
          return;
        }
        rows = ((await r.json()) as { days: DaySummary[] }).days;
        rowsFor = 90;
      } catch {
        $('#sttl')!.textContent = 'Could not load stats. Try again in a moment.';
        return;
      }
    }
    const all = rows!;
    const cur = all.slice(all.length - range);
    const prev = all.slice(all.length - 2 * range, all.length - range);
    const v = sum(cur, 'visits'), pv2 = sum(prev, 'visits'), uq = sum(cur, 'uniques'), pu = sum(prev, 'uniques');
    const taps = merge(cur, 'taps');
    const cl = taps.reduce((s, x) => s + x[1], 0);
    const pc = merge(prev, 'taps').reduce((s, x) => s + x[1], 0);
    $('#sttl')!.textContent = `${dayLabel(cur[0].date)} to ${dayLabel(cur[cur.length - 1].date)} (UTC)`;
    $('#kpis')!.innerHTML = [
      ['Visits', fmt(v), pct(v, pv2)],
      ['Unique visitors', fmt(uq), pct(uq, pu)],
      ['Link taps', fmt(cl), pct(cl, pc)],
      ['Taps per visit', v ? (cl / v).toFixed(2) : '0', '<small>link taps divided by visits</small>'],
    ]
      .map((k) => `<div class="kpi"><span>${k[0]}</span><b>${k[1]}</b>${k[2]}</div>`)
      .join('');
    const pk = cur.reduce((a, b) => (b.visits > a.visits ? b : a));
    $('#peak')!.textContent = pk.visits ? `Busiest day: ${dayLabel(pk.date)}, ${fmt(pk.visits)} visits` : 'No visits yet';
    const langs = merge(cur, 'lang');
    const langTotal = langs.reduce((s, x) => s + x[1], 0);
    $('#g2')!.innerHTML =
      `<section class="box"><div class="bh"><h2>Top links</h2><span class="muted">taps</span></div>${bars(taps, cl, linkName)}</section>` +
      `<section class="box"><div class="bh"><h2>Where visitors come from</h2><span class="muted">visits</span></div>${bars(merge(cur, 'src'), v, (x) => x)}</section>` +
      `<section class="box"><div class="bh"><h2>Countries</h2><span class="muted">visits</span></div>${bars(merge(cur, 'ctry'), v, country)}</section>` +
      `<section class="box"><div class="bh"><h2>Languages</h2><span class="muted">page views per language</span></div>${bars(langs, langTotal, (x) => LANG_NAME[x as Lang] || x)}</section>` +
      `<section class="box"><div class="bh"><h2>Devices</h2><span class="muted">visits</span></div>${bars(merge(cur, 'dev'), v, (x) => x)}</section>`;
    $('#tbl')!.innerHTML = `<table><thead><tr><th scope="col">Day</th><th scope="col">Visits</th><th scope="col">Unique</th><th scope="col">Taps</th></tr></thead><tbody>${cur
      .slice()
      .reverse()
      .map((d) => `<tr><td>${dayLabel(d.date)}</td><td>${d.visits}</td><td>${d.uniques}</td><td>${Object.values(d.taps).reduce((s, n) => s + n, 0)}</td></tr>`)
      .join('')}</tbody></table>`;
    draw();
  };

  /* ---------- routing ---------- */
  const route = () => {
    view = location.hash === '#stats' ? 'stats' : 'dashboard';
    document.body.dataset.view = view;
    document.querySelectorAll<HTMLElement>('.dtabs [data-view]').forEach((b) => b.setAttribute('aria-current', b.dataset.view === view ? 'page' : 'false'));
    if (view === 'stats') stats();
    else paint();
  };

  /* ---------- events ---------- */
  const edRoot = $('#dash')!;
  const onClick = async (e: MouseEvent) => {
    const b = (e.target as Element).closest<HTMLElement>('button');
    if (!b || b.closest('#pv')) return;
    const d = b.dataset;
    if (d.view) {
      location.hash = d.view === 'stats' ? 'stats' : '';
      return;
    }
    if (d.rg) {
      range = Number(d.rg);
      stats();
      return;
    }
    if (d.el && (LANGS as readonly string[]).includes(d.el)) {
      edLang = d.el as Lang;
      ed();
      paint();
      return;
    }
    if (d.act === 'logout') {
      if (JSON.stringify(S) !== saved && !confirm('You have unsaved changes. Sign out anyway?')) return;
      await fetch('/api/logout', { method: 'POST' });
      location.href = '/admin';
      return;
    }
    const a = d.act;
    if (!a) return;
    const list = d.list as ListName | undefined;
    const arr = list ? (S[list] as { id: string }[]) : null;
    const i = arr ? arr.findIndex((x) => x.id === d.id) : -1;
    if (a === 'up' && arr && i > 0) [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
    else if (a === 'down' && arr && i >= 0 && i < arr.length - 1) [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]];
    else if (a === 'del' && arr && i >= 0) {
      const [gone] = arr.splice(i, 1);
      toast((list === 'hl' ? 'Highlight' : 'Link') + ' removed', {
        label: 'Undo',
        fn: () => {
          arr.splice(i, 0, gone);
          ed();
          paint();
        },
      });
    } else if (a === 'rm-img' && list && d.id) {
      const x = find(list, d.id);
      if (x) x.img = null;
    } else if (a === 'add') S.links.push({ id: 'x' + Date.now().toString(36), ic: 'link', kind: 'url', custom: true, v: 'https://', img: null, on: true, t: { en: 'New link', ar: 'رابط جديد', sv: 'Ny länk' } });
    else if (a === 'add-hl') S.hl.push({ id: 'h' + Date.now().toString(36), ic: 'heart', img: null, url: '', t: { en: 'New', ar: 'جديد', sv: 'Ny' } });
    else if (a === 'rm-photo') S.photo = null;
    else if (a === 'rm-bg') S.bg = null;
    else if (a === 'save') {
      b.setAttribute('disabled', '');
      try {
        const r = await fetch('/api/content', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(S) });
        const j = await r.json().catch(() => ({}));
        if (r.status === 401) {
          toast('Your session ended. Sign in again in a new tab, then save here.');
          return;
        }
        if (!r.ok) throw new Error(j.error || 'Save failed');
        S = j as Content;
        saved = JSON.stringify(S);
        ed();
        paint();
        toast('Saved. The page is live.');
      } catch (err) {
        toast(err instanceof Error ? err.message : 'Save failed');
      } finally {
        b.removeAttribute('disabled');
      }
      return;
    } else if (a === 'revert') {
      S = JSON.parse(saved);
      ed();
      paint();
      toast('Back to the last saved version');
      return;
    } else if (a === 'reset') {
      if (!armed) {
        armed = true;
        b.textContent = 'Click again to reset';
        setTimeout(() => {
          armed = false;
          if (b.isConnected) b.textContent = 'Reset to placeholders';
        }, 3000);
        return;
      }
      armed = false;
      S = defaultContent();
      ed();
      paint();
      toast('Placeholders loaded. Save to publish them.');
      return;
    } else return;
    ed();
    paint();
  };

  const onInput = (e: Event) => {
    const el = e.target as HTMLInputElement;
    const id = el.id || '';
    let m: RegExpMatchArray | null;
    if (id === 'f-name') S.name[edLang] = el.value;
    else if (id === 'f-bio') S.bio[edLang] = el.value;
    else if (id === 'f-handle') S.handle = el.value;
    else if (id === 's-title') S.song.title = el.value;
    else if (id === 's-artist') S.song.artist = el.value;
    else if (id === 's-url') S.song.url = el.value.trim();
    else if ((m = id.match(/^tts-([0-2])$/))) S.tts[Number(m[1])] = el.value;
    else if ((m = id.match(/^(links|hl)-t-(.+)$/))) {
      const x = find(m[1] as ListName, m[2]);
      if (x) x.t[edLang] = el.value;
    } else if ((m = id.match(/^links-v-(.+)$/))) {
      const x = find('links', m[1]);
      if (x) x.v = el.value;
    } else if ((m = id.match(/^hl-u-(.+)$/))) {
      const x = find('hl', m[1]);
      if (x) x.url = el.value;
    } else if ((m = id.match(/^m-u-(.+)$/))) {
      const x = S.money.find((y) => y.id === m![1]);
      if (x) x.url = el.value;
    } else return;
    paint();
  };

  const onChange = async (e: Event) => {
    const el = e.target as HTMLInputElement;
    const id = el.id || '';
    let m: RegExpMatchArray | null;
    if (el.type === 'file') {
      const f = el.files?.[0];
      if (!f) return;
      if (!/^image\/(png|jpeg|gif|webp)$/.test(f.type)) return toast('Please pick a PNG, JPEG, GIF or WebP image');
      if (f.size > 15e6) return toast('Please pick an image under 15 MB');
      toast('Uploading…');
      try {
        const url = await upload(f);
        if (id === 'f-photo') S.photo = url;
        else if (id === 'f-bg') S.bg = url;
        else if (id === 's-img') S.song.img = url;
        else if ((m = id.match(/^(links|hl)-img-(.+)$/))) {
          const x = find(m[1] as ListName, m[2]);
          if (x) x.img = url;
        }
        ed();
        paint();
        toast('Image added. Save to publish it.');
      } catch (err) {
        toast(err instanceof Error ? err.message : 'Upload failed');
      }
      return;
    }
    if (el.name === 'theme' && (THEME_IDS as readonly string[]).includes(el.value)) S.theme = el.value as ThemeId;
    else if (id === 'f-anim') S.anim = el.checked;
    else if (id === 'f-lang' && (LANGS as readonly string[]).includes(el.value)) S.lang = el.value as Lang;
    else if ((m = id.match(/^links-on-(.+)$/))) {
      const x = find('links', m[1]);
      if (x) x.on = el.checked;
    } else if ((m = id.match(/^links-k-(.+)$/))) {
      const x = find('links', m[1]);
      if (x) {
        x.kind = el.value as SiteLink['kind'];
        x.ic = el.value === 'mail' ? 'mail' : el.value === 'tel' ? 'phone' : 'link';
      }
    } else if ((m = id.match(/^m-on-(.+)$/))) {
      const x = S.money.find((y) => y.id === m![1]);
      if (x) x.on = el.checked;
    } else return;
    ed();
    paint();
  };

  const ch = $('#ch')!;
  const onMove = (e: PointerEvent) => {
    if (!CH) return;
    const r = ch.getBoundingClientRect();
    const x = e.clientX - r.left;
    const i = Math.max(0, Math.min(CH.d.length - 1, Math.round(((x - CH.pl) / (CH.W - CH.pl - CH.pr)) * (CH.d.length - 1))));
    const p = CH.d[i];
    const cx = $('#cx'), cd = $('#cd'), tip = $('#tip')!;
    cx?.setAttribute('x1', String(CH.X(i)));
    cx?.setAttribute('x2', String(CH.X(i)));
    cx?.setAttribute('visibility', 'visible');
    cd?.setAttribute('cx', String(CH.X(i)));
    cd?.setAttribute('cy', String(CH.Y(p.visits)));
    cd?.setAttribute('visibility', 'visible');
    tip.hidden = false;
    tip.textContent = `${dayLabel(p.date)}: ${fmt(p.visits)} visits, ${fmt(p.uniques)} unique`;
    tip.style.left = CH.X(i) + 'px';
    tip.style.top = CH.Y(p.visits) + 'px';
  };
  const onLeave = () => {
    $('#tip')!.hidden = true;
    ['#cx', '#cd'].forEach((s) => $(s)?.setAttribute('visibility', 'hidden'));
  };
  const beforeUnload = (e: BeforeUnloadEvent) => {
    if (JSON.stringify(S) !== saved) e.preventDefault();
  };

  document.addEventListener('click', onClick);
  edRoot.addEventListener('input', onInput);
  edRoot.addEventListener('change', onChange);
  ch.addEventListener('pointermove', onMove);
  ch.addEventListener('pointerleave', onLeave);
  addEventListener('hashchange', route);
  addEventListener('beforeunload', beforeUnload);
  const ro = new ResizeObserver(draw);
  ro.observe(ch);

  ed();
  route();

  return () => {
    preview.destroy();
    document.removeEventListener('click', onClick);
    edRoot.removeEventListener('input', onInput);
    edRoot.removeEventListener('change', onChange);
    ch.removeEventListener('pointermove', onMove);
    ch.removeEventListener('pointerleave', onLeave);
    removeEventListener('hashchange', route);
    removeEventListener('beforeunload', beforeUnload);
    ro.disconnect();
  };
}
