import { SidebarHeader, SidebarMenuButton, SidebarMenuItem, useSidebar } from '@/components/ui/sidebar';
import { Skeleton } from '@/components/ui/skeleton';
import { UserAvatar } from '@/components/user-avatar';
import { useUser } from '@clerk/nextjs';
import Link from 'next/link';
import React from 'react';

const StudioSidebarHeader = () => {
  const { user } = useUser();
  const { state } = useSidebar();
  if (!user)
    return (
      <SidebarHeader className="flex flex-col items-center pb-4">
        <Skeleton className="size-[112px] rounded-full mb-2" />
        <div className="flex flex-col items-center text-center">
          <Skeleton className="h-4 w-20 mb-1" />
          <Skeleton className="h-3 w-28" />
        </div>
      </SidebarHeader>
    );
  if (state === 'collapsed')
    return (
      <SidebarMenuItem className="flex flex-col items-center pb-4">
        <SidebarMenuButton tooltip={'Your profile'} asChild>
          <Link
            href={'/users/current'}
            className="flex items-center justify-center pb-4"
          >
            <UserAvatar
              imageUrl={user.imageUrl}
              name={user.fullName ?? 'user'}
              size="sm"
              className="hover:opacity-80 transition-opacity"
            />
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  return (
    <SidebarHeader className="flex flex-col items-center pb-4">
      <Link
        href={'/users/current'}
        className="flex items-center justify-center pb-4"
      >
        <UserAvatar
          imageUrl={user.imageUrl}
          name={user.fullName ?? 'user'}
          className="size-[112px] hover:opacity-80 transition-opacity"
        />
      </Link>
      <div className="flex flex-col items-center text-center">
        <p className="text-sm font-medium">Your profile</p>
        <p className="text-xs text-muted-foreground">{user.fullName}</p>
      </div>
    </SidebarHeader>
  );
};

export default StudioSidebarHeader;
