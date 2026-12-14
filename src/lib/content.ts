import 'server-only';
import { kv } from './store';
import { defaultContent } from './defaults';
import { sanitizeContent } from './sanitize';
import type { Content } from './types';

export async function loadContent(): Promise<Content> {
  try {
    const saved = await kv('site').getJSON<unknown>('content');
    return saved ? sanitizeContent(saved) : defaultContent();
  } catch (err) {
    console.error('Could not load content, showing placeholders', err);
    return defaultContent();
  }
}

export async function saveContent(input: unknown): Promise<Content> {
  const clean = sanitizeContent(input);
  await kv('site').setJSON('content', clean);
  return clean;
}
