'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AppSidebar from '@/components/Common/AppSidebar';

export default function AppLayout({ children }) {
  const router = useRouter();

  useEffect(() => {
    const token = window.localStorage.getItem('accessToken');
    if (!token) {
      router.replace('/login');
    }
  }, [router]);

  // Don't render protected content until we've checked auth
  if (typeof window !== 'undefined' && !window.localStorage.getItem('accessToken')) {
    return null;
  }

  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <main className="flex-1 overflow-auto p-6 lg:p-8">{children}</main>
    </div>
  );
}
