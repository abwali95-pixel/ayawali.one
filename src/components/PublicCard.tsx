'use client';

import { useEffect, useRef } from 'react';
import type { Content, Lang } from '@/lib/types';
import { LANGS } from '@/lib/types';
import { mountCard } from '@/client/controller';

const KEY = 'ayw-lang';

/** Picks the visitor's language: their last choice, then their browser, then the site default. */
function pickLang(fallback: Lang): Lang {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved && (LANGS as readonly string[]).includes(saved)) return saved as Lang;
  } catch {}
  for (const l of navigator.languages || []) {
    const short = l.slice(0, 2).toLowerCase();
    if ((LANGS as readonly string[]).includes(short)) return short as Lang;
  }
  return fallback;
}

function send(body: Record<string, unknown>) {
  const data = JSON.stringify(body);
  try {
    if (navigator.sendBeacon?.(new URL('/api/track', location.href), new Blob([data], { type: 'text/plain' }))) return;
  } catch {}
  fetch('/api/track', { method: 'POST', body: data, keepalive: true }).catch(() => {});
}

export default function PublicCard({ content, html }: { content: Content; html: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    document.body.dataset.view = 'page';
    const lang = pickLang(content.lang);
    const ctl = mountCard(root, {
      content: () => content,
      lang,
      onLang: (l) => {
        try {
          localStorage.setItem(KEY, l);
        } catch {}
        document.documentElement.lang = l;
        send({ e: 'lang', lang: l });
      },
      onTap: (id) => send({ e: 'tap', id, lang: ctl.lang }),
    });
    document.documentElement.lang = lang;
    if (lang !== content.lang) ctl.paint();
    const params = new URLSearchParams(location.search);
    send({ e: 'view', lang, ref: document.referrer, src: params.get('utm_source') || params.get('src') || '' });
    return () => ctl.destroy();
  }, [content]);

  return <div id="stage" ref={ref} dangerouslySetInnerHTML={{ __html: html }} />;
}
