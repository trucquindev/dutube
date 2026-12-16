'use client';

import React, { Suspense } from 'react';
import { CategoriesSection } from '../sections/categories-section';
import { VideosSection } from '../sections/videos-section';

interface HomeViewProps {
  categoryId?: string;
}

export default function HomeView({ categoryId }: HomeViewProps) {
  return (
    <div className="w-full">
      {/* Categories Filter */}
      <div className="sticky top-16 z-40 bg-background border-b">
        <Suspense fallback={<div className="h-14" />}>
          <CategoriesSection categoryId={categoryId} />
        </Suspense>
      </div>

      {/* Videos Grid */}
      <main className="max-w-[2400px] mx-auto px-4 py-6">
        <Suspense fallback={<div className="h-96" />}>
          <VideosSection categoryId={categoryId} />
        </Suspense>
      </main>
    </div>
  );
}
