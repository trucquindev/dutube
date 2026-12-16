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
    <form onSubmit={handleSearch} className="flex gap-sm">
      <Input
        type="text"
        placeholder="Search videos, channels, playlists..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="rounded-full bg-muted text-foreground placeholder:text-muted-foreground focus:bg-card"
      />
      <Button
        type="submit"
        variant="ghost"
        size="icon"
        className="rounded-full"
      >
        <Search className="h-5 w-5" />
      </Button>
    </form>
  );
}
