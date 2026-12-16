import HomeView from '@/modules/home/ui/view/home-view';

export const dynamic = 'force-dynamic';

interface HomePageProps {
  searchParams: Promise<{
    categoryId?: string;
  }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const { categoryId } = await searchParams;

  return <HomeView categoryId={categoryId} />;
}
