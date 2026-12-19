'use client';

import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';

export function SearchBar() {
  return <Suspense fallback={<div className="h-10 w-full rounded-full bg-muted/50" />}><SearchBarContent /></Suspense>;
}

function SearchBarContent() {
  const router = useRouter();
  const params = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');
  useEffect(() => { setSearchQuery(params.get('q') ?? ''); }, [params]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchQuery.trim();
    router.push(query ? `/search?q=${encodeURIComponent(query)}` : '/search');
  };

  return (
    <form onSubmit={handleSearch} className="flex w-full">
      <Input
        type="text"
        placeholder="Search"
        aria-label="Search videos and channels"
        maxLength={100}
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="h-10 rounded-l-full rounded-r-none border-r-0 bg-background px-4 text-foreground placeholder:text-muted-foreground"
      />
      <Button
        type="submit"
        aria-label="Search"
        variant="ghost"
        size="icon"
        className="h-10 w-14 rounded-l-none rounded-r-full border border-input bg-muted/50 hover:bg-muted"
      >
        <Search className="h-5 w-5" />
      </Button>
    </form>
  );
}
