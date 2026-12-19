'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight, Clapperboard, Clock, Compass, History, Home, Library, ListVideo, RadioTower, ThumbsUp, UserCircle, type LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { storedAccessToken, subscribeAuth } from '@/lib/api/session';

interface NavItem { href: string; label: string; icon: LucideIcon; }
interface AppSidebarProps { isOpen: boolean; onNavigate?: () => void; }

const primary: NavItem[] = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/search', label: 'Explore', icon: Compass },
  { href: '/subscriptions', label: 'Subscriptions', icon: RadioTower },
];

const personal: NavItem[] = [
  { href: '/library', label: 'Library', icon: Library },
  { href: '/history', label: 'History', icon: History },
  { href: '/playlists', label: 'Playlists', icon: ListVideo },
  { href: '/watch-later', label: 'Watch later', icon: Clock },
  { href: '/liked-videos', label: 'Liked videos', icon: ThumbsUp },
];

const compact: NavItem[] = [primary[0], primary[1], primary[2], personal[1], { href: '/studio', label: 'You', icon: UserCircle }];

function NavLink({ item, active, collapsed = false, onNavigate }: { item: NavItem; active: boolean; collapsed?: boolean; onNavigate?: () => void }) {
  const Icon = item.icon;
  return (
    <Link href={item.href} onClick={onNavigate} aria-current={active ? 'page' : undefined}
      className={collapsed
        ? 'flex h-[72px] w-full flex-col items-center justify-center gap-1 rounded-lg px-1 text-[10px] leading-3 hover:bg-muted'
        : `flex h-10 w-full items-center gap-6 rounded-lg px-3 text-sm hover:bg-muted ${active ? 'bg-muted font-semibold' : 'font-normal'}`}>
      <Icon className="h-5 w-5 shrink-0" strokeWidth={active ? 2.3 : 1.7} />
      <span className={collapsed ? 'max-w-full truncate' : 'truncate'}>{item.label}</span>
    </Link>
  );
}

export function AppSidebar({ isOpen, onNavigate }: AppSidebarProps) {
  const pathname = usePathname();
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    const sync = () => setSignedIn(Boolean(storedAccessToken()));
    sync();
    return subscribeAuth(sync);
  }, []);
  const active = (href: string) => href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

  if (!isOpen) {
    return <aside className="hidden h-full w-[72px] shrink-0 lg:block"><nav className="flex flex-col px-1 pt-2">{compact.map(item => <NavLink key={item.href} item={item} active={active(item.href)} collapsed onNavigate={onNavigate} />)}</nav></aside>;
  }

  return (
    <aside className="h-full w-[240px] shrink-0 bg-background">
      <nav className="h-full overflow-y-auto px-3 pb-6 pt-2">
        <div className="space-y-0.5 pb-3">
          {primary.map(item => <NavLink key={item.href} item={item} active={active(item.href)} onNavigate={onNavigate} />)}
        </div>
        <div className="border-t border-border py-3">
          <Link href={signedIn ? '/history' : '/login'} onClick={onNavigate} className="mb-1 flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-semibold hover:bg-muted">
            You <ChevronRight className="h-4 w-4" />
          </Link>
          {personal.map(item => <NavLink key={item.href} item={item} active={active(item.href)} onNavigate={onNavigate} />)}
        </div>
        <div className="border-t border-border py-3">
          <p className="px-3 pb-1 pt-1 text-sm font-semibold">Explore</p>
          <NavLink item={{ href: '/studio', label: 'Creator Studio', icon: Clapperboard }} active={active('/studio')} onNavigate={onNavigate} />
        </div>
        {!signedIn && <div className="border-t border-border px-3 py-4">
          <p className="mb-3 text-xs leading-5 text-muted-foreground">Sign in to like videos, comment, and subscribe.</p>
          <Link href="/login" onClick={onNavigate} className="inline-flex h-9 items-center gap-2 rounded-full border border-border px-3 text-sm font-semibold text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950">
            <UserCircle className="h-5 w-5" /> Sign in
          </Link>
        </div>}
      </nav>
    </aside>
  );
}
