'use client';

import { Menu, Upload, Bell } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/common/theme-toggle';
import { UserMenu } from './user-menu';
import { SearchBar } from './search-bar';
import { useRouter } from 'next/navigation';

interface AppHeaderProps {
  onSidebarToggle: () => void;
}

export function AppHeader({ onSidebarToggle }: AppHeaderProps) {
  const router = useRouter();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card shadow-sm">
      <div className="flex items-center justify-between gap-lg px-lg py-sm">
        {/* Left Section: Logo & Menu Toggle */}
        <div className="flex items-center gap-lg min-w-fit">
          <Button
            variant="ghost"
            size="icon"
            onClick={onSidebarToggle}
            className="hidden lg:flex"
          >
            <Menu className="h-5 w-5" />
          </Button>

          <Link href="/" className="flex items-center gap-sm font-bold text-xl">
            <div className="rounded-lg bg-primary p-sm">
              <span className="text-primary-foreground">VM</span>
            </div>
            <span className="hidden sm:inline">VideoMind</span>
          </Link>
        </div>

        {/* Center Section: Search */}
        <div className="flex-1 max-w-xl px-lg">
          <SearchBar />
        </div>

        {/* Right Section: Actions & User Menu */}
        <div className="flex items-center gap-sm">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push('/studio/upload')}
            title="Upload video"
          >
            <Upload className="h-5 w-5" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            title="Notifications"
          >
            <Bell className="h-5 w-5" />
          </Button>

          <ThemeToggle />

          <UserMenu />
        </div>
      </div>
    </header>
  );
}
