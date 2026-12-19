'use client';

import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function SearchBar() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <form onSubmit={handleSearch} className="flex w-full">
      <Input
        type="text"
        placeholder="Search"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="h-10 rounded-l-full rounded-r-none border-r-0 bg-background px-4 text-foreground placeholder:text-muted-foreground"
      />
      <Button
        type="submit"
        variant="ghost"
        size="icon"
        className="h-10 w-14 rounded-l-none rounded-r-full border border-input bg-muted/50 hover:bg-muted"
      >
        <Search className="h-5 w-5" />
      </Button>
    </form>
  );
}
