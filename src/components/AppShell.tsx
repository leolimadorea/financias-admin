'use client';

import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { IconBell, IconMenu, IconSearch } from './icons';
import { Avatar } from './ui';
import { useAuth } from '@/lib/auth';

/** Authenticated chrome: fixed sidebar on desktop, drawer on mobile, sticky topbar. */
export function AppShell({ title, children }: { title: string; children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { session } = useAuth();

  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        <Sidebar />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/50" onClick={() => setMobileOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-64">
            <Sidebar onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      {/* Main column */}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/80 px-4 backdrop-blur sm:px-6">
          <button
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Abrir menu"
          >
            <IconMenu />
          </button>

          <h1 className="text-lg font-semibold text-slate-900">{title}</h1>

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <div className="relative hidden sm:block">
              <IconSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                placeholder="Buscar…"
                className="h-9 w-44 rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-700 outline-none transition focus:w-56 focus:border-brand-400 focus:bg-white focus:ring-2 focus:ring-brand-100 md:w-56"
              />
            </div>
            <button className="relative rounded-xl p-2 text-slate-500 hover:bg-slate-100" aria-label="Notificações">
              <IconBell />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
            </button>
            {session && <Avatar name={session.admin.name} initials={session.admin.name.slice(0, 2).toUpperCase()} size={36} />}
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
