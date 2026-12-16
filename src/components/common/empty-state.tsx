'use client';

import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface EmptyStateProps {
  icon?: React.ComponentType<{ className?: string }>;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function EmptyState({
  icon: IconComponent = Search,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-lg p-2xl text-center">
      <div className="rounded-full bg-muted p-3xl">
        <IconComponent className="h-12 w-12 text-muted-foreground" />
      </div>

      <div className="max-w-sm">
        <h3 className="text-xl font-semibold text-foreground mb-sm">{title}</h3>
        {description && (
          <p className="text-sm text-muted-foreground mb-lg">{description}</p>
        )}
      </div>

      {action && (
        <Button onClick={action.onClick} variant="default">
          {action.label}
        </Button>
      )}
    </div>
  );
}
