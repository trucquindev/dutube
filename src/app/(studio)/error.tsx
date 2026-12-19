'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { AlertTriangle } from 'lucide-react';

export default function StudioError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-6">
        <div className="rounded-full bg-destructive/10 p-8 w-fit mx-auto">
          <AlertTriangle className="w-12 h-12 text-destructive" />
        </div>
        <div>
          <h1 className="text-2xl font-bold mb-2">Something went wrong</h1>
          <p className="text-muted-foreground mb-4">{error.message}</p>
        </div>
        <Button onClick={reset}>Try again</Button>
      </div>
    </div>
  );
}
