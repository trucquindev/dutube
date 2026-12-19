import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export function StudioComingSoon({ title }: { title: string }) {
  return <div className="mx-auto max-w-5xl px-5 py-10"><Link href="/studio" className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />Dashboard</Link><h1 className="text-2xl font-semibold">{title}</h1><p className="mt-2 text-sm text-muted-foreground">This Studio page is coming next.</p></div>;
}
