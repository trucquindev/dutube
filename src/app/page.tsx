'use client';
import { Button } from '@/components/ui/button';

export default function Home() {
  return (
    <div className="text-center text-red-500">
      Hello world
      <Button onClick={() => alert('Hello word')}>Hello ae</Button>
    </div>
  );
}
