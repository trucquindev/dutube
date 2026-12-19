'use client';

import React from 'react';
import { StudioLayout } from '@/modules/studio/components/studio-layout';

export default function StudioGroupLayout({ children }: { children: React.ReactNode }) {
  return <StudioLayout>{children}</StudioLayout>;
}
