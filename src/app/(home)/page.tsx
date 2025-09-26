import HomeView from '@/modules/home/ui/view/home-view';
import { HydrateClient, trpc } from '@/trpc/server';

export const dynamic = 'force-dynamic';
interface HomeViewProps {
  searchParams: Promise<{
    categoryId?: string;
  }>;
}
const Page = async ({ searchParams }: HomeViewProps) => {
  const { categoryId } = await searchParams;
  void trpc.categories.getMany.prefetch();
  return (
    <HydrateClient>
      <HomeView categoryId={categoryId} />
    </HydrateClient>
  );
};
export default Page;
