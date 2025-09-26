'use client';
import { trpc } from '@/trpc/client';
import { ErrorBoundary } from 'react-error-boundary';
import React, { Suspense } from 'react';
import { FilterCarousel } from '@/components/filter-carousel';
interface CategoriesSectionProps {
  categoryId?: string;
}
export const CategoriesSection = ({ categoryId }: CategoriesSectionProps) => {
  return (
    <Suspense fallback={<FilterCarousel isLoading data={[]} />}>
      <ErrorBoundary fallback={<div>Something went wrong</div>}>
        <CategoriesSectionSuspense categoryId={categoryId} />
      </ErrorBoundary>
    </Suspense>
  );
};
const CategoriesSectionSuspense = ({ categoryId }: CategoriesSectionProps) => {
  const [categories] = trpc.categories.getMany.useSuspenseQuery();
  const data = categories.map((category) => ({
    label: category.name,
    value: category.id,
  }));
  return (
    <FilterCarousel
      onSelect={(e) => console.log(e)}
      value={categoryId}
      data={data}
    />
  );
};
