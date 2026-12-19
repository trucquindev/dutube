import type { Metadata } from 'next';
import { SearchPage } from '@/modules/search/search-page';
import { searchParams } from '@/modules/search/search-data';

export default async function Page({ searchParams: params }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const values = searchParams(await params);
  return <SearchPage {...values} />;
}

export async function generateMetadata({ searchParams: params }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const { q } = searchParams(await params);
  return { title: q ? `${q} - Search - VideoMind` : 'Explore - VideoMind' };
}
