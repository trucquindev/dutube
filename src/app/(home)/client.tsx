'use client';
import { trpc } from '@/trpc/client';
import React from 'react';

const ClientPage = () => {
  const [data] = trpc.hello.useSuspenseQuery({ text: 'Quynh Nguyen' });
  return (
    <div>
      <div>Client says: {data.greeting}</div>
    </div>
  );
};

export default ClientPage;
