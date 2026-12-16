'use client';

import { UserButton, useAuth } from '@clerk/nextjs';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export function UserMenu() {
  const { isSignedIn } = useAuth();

  if (!isSignedIn) {
    return (
      <Button asChild size="sm">
        <Link href="/login">Sign In</Link>
      </Button>
    );
  }

  return <UserButton afterSignOutUrl="/" />;
}

