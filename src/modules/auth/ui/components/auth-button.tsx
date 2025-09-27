'use client';
import { Button } from '@/components/ui/button';
import { SignedIn, SignedOut, UserButton, SignInButton } from '@clerk/nextjs';
import { ClapperboardIcon, UserCircle } from 'lucide-react';
import React from 'react';

const AuthButton = () => {
  // TODO: add different auth states
  return (
    <>
      <SignedIn>
        <div className="w-full h-full flex justify-center items-center p-1 border-[4px] border-blue-500/20 rounded-full shadow-sm">
          <UserButton>
            <UserButton.MenuItems>
              <UserButton.Link
                label="Studio"
                href="/studio"
                labelIcon={<ClapperboardIcon className="size-4" />}
              />
              <UserButton.Action label="manageAccount" />
            </UserButton.MenuItems>
          </UserButton>
        </div>
      </SignedIn>
      <SignedOut>
        <SignInButton>
          <Button
            variant="outline"
            className="px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-500 border-blue-500/20 rounded-full shadow-none"
          >
            <UserCircle />
            <span>Sign in</span>
          </Button>
        </SignInButton>
      </SignedOut>
    </>
  );
};

export default AuthButton;
