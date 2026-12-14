import type { Metadata } from 'next';
import { loadContent } from '@/lib/content';
import { card, initialView } from '@/client/render';
import PublicCard from '@/components/PublicCard';

// Content changes whenever the admin saves, so render on each request.
export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const c = await loadContent();
  const title = c.name[c.lang] || c.name.en || 'ayawali.one';
  const description = (c.bio[c.lang] || c.bio.en).slice(0, 160);
  const image = c.photo && c.photo.startsWith('/api/media/') ? [c.photo] : undefined;
  return { title, description, openGraph: { title, description, images: image, type: 'profile' }, twitter: { card: 'summary', title, description } };
}

export default async function Home() {
  const content = await loadContent();
  const html = card(content, content.lang, initialView());
  return <PublicCard content={content} html={html} />;
}
