"use client";

import React from "react";
import { CategoriesSection, VideosSection } from "../sections/videos-section";

interface HomeViewProps {
  categoryId?: string;
  sort?: string;
}

export default function HomeView({ categoryId, sort }: HomeViewProps) {
  return (
    <div className="w-full min-h-full">
      <div className="sticky top-0 z-20 bg-background/95 backdrop-blur">
        <CategoriesSection categoryId={categoryId} sort={sort} />
      </div>

      <main className="mx-auto max-w-[2400px] px-4 pb-12 pt-5 sm:px-6">
        <VideosSection categoryId={categoryId} sort={sort} />
      </main>
    </div>
  );
}
