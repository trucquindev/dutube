'use client';

import { ReactNode } from 'react';

export interface VideoGridProps {
  children: ReactNode;
  columns?: 'auto' | number;
}

export function VideoGrid({ children, columns = 'auto' }: VideoGridProps) {
  const colsClass =
    columns === 'auto'
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4'
      : `grid-cols-${columns}`;

  return (
    <div className={`grid ${colsClass} gap-x-4 gap-y-7`}>
      {children}
    </div>
  );
}
