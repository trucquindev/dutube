'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ChevronDown, LucideIcon } from 'lucide-react';
import {
  Home,
  Compass,
  RadioTower,
  History,
  Library,
  ThumbsUp,
  Clock,
  Sparkles,
} from 'lucide-react';

interface NavItem {
  href?: string;
  label?: string;
  icon?: LucideIcon;
  type?: string;
  submenu?: Array<{ href: string; label: string }>;
}

interface AppSidebarProps {
  isOpen: boolean;
}

export function AppSidebar({ isOpen }: AppSidebarProps) {
  const pathname = usePathname();
  const [isCreatorOpen, setIsCreatorOpen] = useState(false);

  const navItems: NavItem[] = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/search', label: 'Explore', icon: Compass },
    { href: '/subscriptions', label: 'Subscriptions', icon: RadioTower },
    { type: 'divider' },
    { href: '/history', label: 'History', icon: History },
    { href: '/library', label: 'Library', icon: Library },
    { href: '/liked-videos', label: 'Liked Videos', icon: ThumbsUp },
    { href: '/watch-later', label: 'Watch Later', icon: Clock },
    { type: 'divider' },
    {
      label: 'Creator Studio',
      icon: Sparkles,
      submenu: [
        { href: '/studio', label: 'Dashboard' },
        { href: '/studio/upload', label: 'Upload Video' },
        { href: '/studio/videos', label: 'My Videos' },
      ],
    },
  ];

  const isActive = (href: string) => pathname === href;

  return (
    <aside
      className={`hidden border-r border-border bg-sidebar shadow-sm transition-all duration-300 lg:block ${
        isOpen ? 'w-64' : 'w-20'
      }`}
    >
      <nav className="flex flex-col gap-sm overflow-y-auto p-lg pb-2xl">
        {navItems.map((item, idx) => {
          if (item.type === 'divider') {
            return (
              <div key={`divider-${idx}`} className="my-sm border-t border-sidebar-border" />
            );
          }

          if (item.submenu) {
            const Icon = item.icon;
            if (!Icon) return null;
            const isItemOpen = isCreatorOpen;

            return (
              <div key={item.label}>
                <Button
                  variant={isItemOpen ? 'secondary' : 'ghost'}
                  className={`w-full justify-between text-sidebar-foreground ${
                    isOpen ? '' : 'h-10 w-10 p-0'
                  }`}
                  onClick={() => setIsCreatorOpen(!isItemOpen)}
                >
                  <span className="flex items-center gap-md">
                    <Icon className="h-5 w-5 flex-shrink-0" />
                    {isOpen && item.label}
                  </span>
                  {isOpen && (
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        isItemOpen ? 'rotate-180' : ''
                      }`}
                    />
                  )}
                </Button>

                {isOpen && isItemOpen && (
                  <div className="ml-md space-y-xs border-l border-sidebar-border py-sm pl-md">
                    {item.submenu.map((subitem) => (
                      <Link key={subitem.href} href={subitem.href}>
                        <Button
                          variant={
                            isActive(subitem.href) ? 'default' : 'ghost'
                          }
                          className="w-full justify-start text-sm text-sidebar-foreground"
                        >
                          {subitem.label}
                        </Button>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          }

          if (!item.href || !item.icon) return null;

          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href}>
              <Button
                variant={isActive(item.href) ? 'default' : 'ghost'}
                className={`w-full justify-start text-sidebar-foreground ${
                  isOpen ? '' : 'h-10 w-10 p-0'
                }`}
              >
                <Icon className="h-5 w-5 flex-shrink-0" />
                {isOpen && <span className="ml-md">{item.label}</span>}
              </Button>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
