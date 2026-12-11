'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/auth';
import { CartDrawer } from '@/components/layout/CartDrawer';
import { AppToaster } from '@/components/ui/AppToaster';
import type { Category, SiteSettings } from '@/lib/api-types';

interface ProvidersProps {
  children: React.ReactNode;
  initialSettings?: SiteSettings;
  initialCategories?: Category[];
}

export function Providers({
  children,
  initialSettings,
  initialCategories,
}: ProvidersProps) {
  const [queryClient] = useState(() => {
    const client = new QueryClient({
      defaultOptions: {
        queries: {
          staleTime: 5 * 60 * 1000, // 5 min — aligns with backend/ISR revalidation
          refetchOnWindowFocus: false,
          retry: 1,
        },
      },
    });
    if (initialSettings) {
      client.setQueryData(['site-settings'], initialSettings);
    }
    if (initialCategories && initialCategories.length > 0) {
      client.setQueryData(['categories'], initialCategories);
    }
    return client;
  });

  const checkAuth = useAuthStore((state) => state.checkAuth);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <CartDrawer />
      <AppToaster position="top-center" />
    </QueryClientProvider>
  );
}
