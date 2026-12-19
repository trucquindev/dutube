'use client';

import { useState, useEffect } from 'react';
import { AppHeader } from './app-header';
import { AppSidebar } from './app-sidebar';
import { MobileNav } from './mobile-nav';
import { useIsMobile } from '@/hooks/use-is-mobile';
import { usePathname } from 'next/navigation';

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [mobileSidebar, setMobileSidebar] = useState(false);
  const isMobile = useIsMobile();
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
    if (isMobile) {
      setSidebarOpen(false);
    }
  }, [isMobile]);

  if (pathname === '/studio' || pathname.startsWith('/studio/')) {
    return <div className="min-h-screen bg-background text-foreground">{children}</div>;
  }

  if (!mounted) {
    return <div className="min-h-screen bg-background">{children}</div>;
  }

  return (
    <div className="flex h-screen flex-col bg-background text-foreground">
      {/* Header */}
      <AppHeader onSidebarToggle={() => isMobile ? setMobileSidebar(!mobileSidebar) : setSidebarOpen(!sidebarOpen)} />

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar - Hidden on mobile */}
        {!isMobile && (
          <AppSidebar isOpen={sidebarOpen} />
        )}
        {isMobile && mobileSidebar && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <button className="absolute inset-0 bg-black/50" aria-label="Close navigation" onClick={() => setMobileSidebar(false)} />
            <div className="relative h-full w-[240px] bg-background shadow-xl"><AppSidebar isOpen onNavigate={() => setMobileSidebar(false)} /></div>
          </div>
        )}

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto pb-16 lg:pb-0">
          {children}
        </main>
      </div>

      {/* Mobile Navigation - Visible on mobile only */}
      {isMobile && <MobileNav />}
    </div>
  );
}
