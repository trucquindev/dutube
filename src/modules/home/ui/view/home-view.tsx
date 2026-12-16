"use client";

import React from "react";
import { CategoriesSection, VideosSection } from "../sections/videos-section";

interface HomeViewProps {
  categoryId?: string;
}

export default function HomeView({ categoryId }: HomeViewProps) {
  return (
    <div className="w-full">
      {/* Categories Filter */}
      <div className="sticky top-16 z-40 bg-background border-b">
        <CategoriesSection categoryId={categoryId} />
      </div>

      {/* Videos Grid */}
      <main className="max-w-[2400px] mx-auto px-10 py-6 mt-20">
        <VideosSection categoryId={categoryId} />
      </main>
    </div>
  );
}
