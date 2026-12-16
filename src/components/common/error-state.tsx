'use client';

import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface ErrorStateProps {
  title?: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function ErrorState({
  title = 'Something went wrong',
  description = 'We encountered an error while loading this content. Please try again.',
  action,
}: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-lg p-2xl text-center">
      <div className="rounded-full bg-destructive/10 p-3xl">
        <AlertTriangle className="h-12 w-12 text-destructive" />
      </div>

      <div className="max-w-sm">
        <h3 className="text-xl font-semibold text-foreground mb-sm">{title}</h3>
        {description && (
          <p className="text-sm text-muted-foreground mb-lg">{description}</p>
        )}
      </div>

      {action ? (
        <Button onClick={action.onClick} variant="default">
          {action.label}
        </Button>
      ) : (
        <Button onClick={() => window.location.reload()} variant="default">
          <RefreshCw className="h-4 w-4 mr-2" />
          Try Again
        </Button>
      )}
    </div>
  );
}
