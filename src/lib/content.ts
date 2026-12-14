import 'server-only';
import { cache } from 'react';
import { kv } from './store';
import { defaultContent } from './defaults';
import { sanitizeContent } from './sanitize';
import type { Content } from './types';

/** Cached per request, so the page and its metadata share one read. */
export const loadContent = cache(async function loadContent(): Promise<Content> {
  try {
    const saved = await kv('site').getJSON<unknown>('content');
    return saved ? sanitizeContent(saved) : defaultContent();
  } catch (err) {
    console.error('Could not load content, showing placeholders', err);
    return defaultContent();
  }
});

export async function saveContent(input: unknown): Promise<Content> {
  const clean = sanitizeContent(input);
  await kv('site').setJSON('content', clean);
  return clean;
}
