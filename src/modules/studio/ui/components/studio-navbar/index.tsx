import { SidebarTrigger } from '@/components/ui/sidebar';
import Image from 'next/image';
import Link from 'next/link';
import React from 'react';
import AuthButton from '@/modules/auth/ui/components/auth-button';
import StudioUploadModal from '../studio-upload-modal';

const StudioNavBar = () => {
  return (
    <nav className="fixed top-0 left-0 right-0 bg-white h-16 flex justify-center items-center px-2 pr-5 z-50 border-b shadow-md">
      <div className="flex items-center gap-4 w-full">
        {/* menu and logo */}
        <div className="flex items-center flex-shrink-0">
          <SidebarTrigger />
          <Link href={'/studio'}>
            <div className="p-4 flex items-center gap-1">
              <Image src={'/logo.svg'} alt="logo" width={32} height={32} />
              <p className="text-xl font-semibold tracking-tight">Studio</p>
            </div>
          </Link>
        </div>
        <div className="flex-1" />
        {/* search bar
        <div className="flex-1 flex justify-center max-w-[720px] mx-auto">
          <SearchInput />
        </div> */}
        <div className="flex-shrink-0 items-center flex gap-4">
          <StudioUploadModal />
          <AuthButton />
        </div>
      </div>
    </nav>
  );
};

export default StudioNavBar;
