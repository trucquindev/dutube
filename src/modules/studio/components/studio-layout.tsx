'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeft, BarChart3, LayoutDashboard, Menu, Plus, UserCircle, Video, X } from 'lucide-react';
import { UserMenu } from '@/components/layout/user-menu';
import { ThemeToggle } from '@/components/common/theme-toggle';
import { useAuthToken } from '@/modules/watch/components/watch-auth';

const navigation = [
  { href: '/studio', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/studio/videos', label: 'Content', icon: Video },
  { href: '/studio/channel', label: 'My channel', icon: UserCircle },
  { href: '/studio/analytics', label: 'Analytics', icon: BarChart3 },
];

export function StudioLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { user } = useAuthToken();
  const name = user?.username || 'Your channel';

  return <div className="min-h-screen bg-background">
    <header className="fixed inset-x-0 top-0 z-40 flex h-16 items-center justify-between gap-3 border-b bg-background px-3 sm:px-5">
      <div className="flex min-w-0 items-center gap-2 sm:gap-4">
        <button aria-label="Toggle Studio navigation" aria-expanded={open} onClick={() => setOpen(!open)} className="rounded-full p-2 hover:bg-muted lg:hidden">{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
        <Link href="/studio" className="flex items-center gap-2 font-semibold"><svg viewBox="0 0 32 24" className="h-6 w-8 text-red-600" aria-hidden="true"><path fill="currentColor" d="M30.8 4.1A4 4 0 0 0 28 1.3C25.5.6 16 .6 16 .6S6.5.6 4 1.3a4 4 0 0 0-2.8 2.8C.5 6.6.5 12 .5 12s0 5.4.7 7.9A4 4 0 0 0 4 22.7c2.5.7 12 .7 12 .7s9.5 0 12-.7a4 4 0 0 0 2.8-2.8c.7-2.5.7-7.9.7-7.9s0-5.4-.7-7.9Z"/><path fill="#fff" d="m13 17 8-5-8-5v10Z"/></svg><span>Studio</span></Link>
      </div>
      <div className="flex items-center gap-2 sm:gap-4">
        <Link href="/studio/upload" className="flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium hover:bg-muted"><Plus className="h-5 w-5" /><span className="hidden sm:inline">Create</span></Link>
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
    {open && <button aria-label="Close Studio navigation" onClick={() => setOpen(false)} className="fixed inset-0 top-16 z-30 bg-black/40 lg:hidden" />}
    <aside className={`${open ? 'flex' : 'hidden'} fixed bottom-0 left-0 top-16 z-30 w-60 flex-col border-r bg-background lg:flex`}>
      <div className="flex flex-col items-center px-4 py-7 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-red-600 text-3xl font-semibold text-white">{name.slice(0, 1).toUpperCase()}</div>
        <p className="mt-3 max-w-full truncate text-sm font-semibold">{name}</p>
        <p className="mt-1 text-xs text-muted-foreground">Your channel</p>
      </div>
      <nav aria-label="Studio navigation" className="space-y-1 px-3">
        {navigation.map(item => { const active = item.href === '/studio' ? pathname === item.href : pathname.startsWith(item.href); return <Link key={item.href} href={item.href} onClick={() => setOpen(false)} aria-current={active ? 'page' : undefined} className={`flex items-center gap-4 rounded-lg px-4 py-3 text-sm ${active ? 'bg-muted font-semibold text-red-600' : 'hover:bg-muted'}`}><item.icon className="h-5 w-5" />{item.label}</Link>; })}
        <div className="my-4 border-t" />
        <Link href="/" className="flex items-center gap-4 rounded-lg px-4 py-3 text-sm hover:bg-muted"><ArrowLeft className="h-5 w-5" />Exit Studio</Link>
      </nav>
    </aside>
    <main className="min-h-screen pt-16 lg:ml-60">{children}</main>
  </div>;
}
