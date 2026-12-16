import HomeView from '@/modules/home/ui/view/home-view';
import { HydrateClient, trpc } from '@/trpc/server';

export const dynamic = 'force-dynamic';

interface HomePageProps {
  searchParams: Promise<{
    categoryId?: string;
  }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const { categoryId } = await searchParams;

  // Prefetch data on server
  void trpc.categories.getMany.prefetch();
  void trpc.videos.getMany.prefetch({
    categoryId,
    limit: 20,
    offset: 0,
  });

  return (
    <HydrateClient>
      <HomeView categoryId={categoryId} />
    </HydrateClient>
  );
}
