'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { AppShell } from '@/components/AppShell';
import { Spinner } from '@/components/ui';

function titleForPath(pathname: string): string {
  if (pathname === '/') return 'Dashboard';
  if (pathname.startsWith('/users/')) return 'Detalhes do usuário';
  if (pathname.startsWith('/users')) return 'Usuários';
  if (pathname.startsWith('/transactions')) return 'Transações';
  return 'Finanças Admin';
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { session, ready } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (ready && !session) router.replace('/login');
  }, [ready, session, router]);

  // Until we've read storage (or while redirecting), show a neutral loader.
  if (!ready || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner className="h-7 w-7" />
      </div>
    );
  }

  return <AppShell title={titleForPath(pathname)}>{children}</AppShell>;
}
