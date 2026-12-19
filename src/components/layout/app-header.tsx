'use client';

import { Menu, Plus, Bell } from 'lucide-react';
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
    <header className="sticky top-0 z-50 bg-background">
      <div className="flex h-14 items-center justify-between gap-3 px-3 sm:px-6">
        {/* Left Section: Logo & Menu Toggle */}
        <div className="flex items-center gap-lg min-w-fit">
          <Button
            variant="ghost"
            size="icon"
            onClick={onSidebarToggle}
            className="flex"
            aria-label="Toggle navigation"
          >
            <Menu className="h-5 w-5" />
          </Button>

          <Link href="/" className="flex items-center gap-1.5 font-bold text-xl tracking-tight" aria-label="VideoMind home">
            <svg viewBox="0 0 32 24" className="h-6 w-8 text-red-600" aria-hidden="true"><path fill="currentColor" d="M30.8 4.1A4 4 0 0 0 28 1.3C25.5.6 16 .6 16 .6S6.5.6 4 1.3a4 4 0 0 0-2.8 2.8C.5 6.6.5 12 .5 12s0 5.4.7 7.9A4 4 0 0 0 4 22.7c2.5.7 12 .7 12 .7s9.5 0 12-.7a4 4 0 0 0 2.8-2.8c.7-2.5.7-7.9.7-7.9s0-5.4-.7-7.9Z"/><path fill="#fff" d="m13 17 8-5-8-5v10Z"/></svg>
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
            <Plus className="h-5 w-5" />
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
