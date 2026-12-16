import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { ClerkProvider } from '@clerk/nextjs';
import { TRPCProvider } from '@/trpc/client';
import { Toaster } from '@/components/ui/sonner';
import { AppThemeProvider } from '@/components/providers/theme-provider';
import { AppLayout } from '@/components/layout/app-layout';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'VideoMind - Watch, Understand, Discover',
  description: 'VideoMind: A video-sharing platform with AI-powered features for learning and discovery.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <body className={inter.className}>
          <AppThemeProvider>
            <TRPCProvider>
              <AppLayout>
                {children}
              </AppLayout>
              <Toaster />
            </TRPCProvider>
          </AppThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}

