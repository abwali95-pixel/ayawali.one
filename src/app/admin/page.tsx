import type { Metadata } from 'next';
import { isAdmin } from '@/lib/session';
import { loadContent } from '@/lib/content';
import Login from '@/components/Login';
import Dashboard from '@/components/Dashboard';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Dashboard · ayawali.one', robots: { index: false, follow: false } };

export default async function AdminPage() {
  if (!(await isAdmin())) return <Login />;
  return <Dashboard initial={await loadContent()} />;
}
