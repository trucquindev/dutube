'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { LogOut, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { AuthModal } from '@/components/auth/auth-modal';
import { clearSession, storedUser, subscribeAuth } from '@/lib/api/session';

interface UserData {
  id: string;
  email: string;
  username: string;
  full_name: string;
  avatar_url?: string;
  role?: string;
}

export function UserMenu() {
  const [user, setUser] = useState<UserData | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
    const sync = () => setUser(storedUser<UserData>() ?? null);
    sync();
    return subscribeAuth(sync);
  }, []);

  const handleLogout = () => {
    clearSession();
    setUser(null);
    setShowDropdown(false);
    window.location.reload();
  };

  if (!isHydrated) {
    return <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-800" />;
  }

  if (!user) {
    return (
      <>
        <Button
          size="sm"
          onClick={() => setShowAuthModal(true)}
          className="bg-red-500 hover:bg-red-600"
        >
          Sign In
        </Button>
        <AuthModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
        />
      </>
    );
  }

  const initials = (user.full_name || user.username || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <>
      <div className="relative">
        <button
          onClick={() => setShowDropdown(!showDropdown)}
          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
        >
          <Avatar className="w-8 h-8">
            {user.avatar_url && <AvatarImage src={user.avatar_url} alt={user.full_name} />}
            <AvatarFallback className="bg-red-500 text-white text-xs font-bold">
              {initials}
            </AvatarFallback>
          </Avatar>
        </button>

        {showDropdown && (
          <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-200 dark:border-gray-800 py-2 z-50">
            {/* User info */}
            <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-800">
              <p className="font-semibold text-gray-900 dark:text-white">
                {user.full_name || user.username}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">@{user.username}</p>
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">{user.email}</p>
            </div>

            {/* Menu items */}
            <Link href="/profile" onClick={() => setShowDropdown(false)} className="w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-900 dark:text-white text-sm flex items-center gap-2 transition-colors"><User size={16} />Profile & settings</Link>
            {user.role === 'admin' && <Link href="/admin/videos" onClick={() => setShowDropdown(false)} className="w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-900 dark:text-white text-sm flex items-center gap-2 transition-colors"><User size={16} />Admin moderation</Link>}
            <button
              onClick={() => {
                window.location.href = '/studio';
                setShowDropdown(false);
              }}
              className="w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-900 dark:text-white text-sm flex items-center gap-2 transition-colors"
            >
              <User size={16} />
              Studio
            </button>

            <div className="border-t border-gray-200 dark:border-gray-800" />

            <button
              onClick={handleLogout}
              className="w-full px-4 py-2 text-left hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 text-sm flex items-center gap-2 transition-colors"
            >
              <LogOut size={16} />
              Đăng xuất
            </button>
          </div>
        )}
      </div>

      {/* Close dropdown when clicking outside */}
      {showDropdown && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowDropdown(false)}
        />
      )}
    </>
  );
}

