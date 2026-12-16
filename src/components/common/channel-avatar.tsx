'use client';

import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';

export interface ChannelAvatarProps {
  name: string;
  image?: string;
  size?: 'sm' | 'md' | 'lg';
  asButton?: boolean;
  onClick?: () => void;
}

const sizeClasses = {
  sm: 'h-6 w-6',
  md: 'h-8 w-8',
  lg: 'h-10 w-10',
};

export function ChannelAvatar({
  name,
  image,
  size = 'md',
  asButton = false,
  onClick,
}: ChannelAvatarProps) {
  const content = (
    <Avatar className={sizeClasses[size]}>
      <AvatarImage src={image} />
      <AvatarFallback className="text-xs font-semibold">
        {name.substring(0, 2).toUpperCase()}
      </AvatarFallback>
    </Avatar>
  );

  if (asButton) {
    return (
      <Button
        variant="ghost"
        className="rounded-full p-0 h-auto"
        onClick={onClick}
      >
        {content}
      </Button>
    );
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          {content}
        </TooltipTrigger>
        <TooltipContent>{name}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
