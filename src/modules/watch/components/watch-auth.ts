'use client';

import { useEffect, useState } from 'react';
import { storedAccessToken, storedUser, subscribeAuth } from '@/lib/api/session';

export function useAuthToken() {
  const [token, setToken] = useState<string>();
  const [user, setUser] = useState<{ id: string; username?: string }>();
  useEffect(() => {
    const sync = () => {
      setToken(storedAccessToken());
      setUser(storedUser());
    };
    sync();
    return subscribeAuth(sync);
  }, []);
  return { token, user };
}
