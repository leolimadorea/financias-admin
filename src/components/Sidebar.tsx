'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { IconDashboard, IconUsers, IconTransactions, IconLogout, IconLogo } from './icons';

const NAV = [
  { href: '/', label: 'Dashboard', icon: IconDashboard, exact: true },
  { href: '/users', label: 'Usuários', icon: IconUsers, exact: false },
  { href: '/transactions', label: 'Transações', icon: IconTransactions, exact: false },
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { session, signOut } = useAuth();

  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="flex h-full flex-col bg-sidebar text-slate-300">
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-5 py-5">
        <IconLogo />
        <div className="leading-tight">
          <div className="text-sm font-semibold text-white">Finanças</div>
          <div className="text-[11px] text-slate-400">Painel Admin</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="mt-2 flex-1 space-y-1 px-3">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Geral</p>
        {NAV.map(({ href, label, icon: Icon, exact }) => {
          const active = isActive(href, exact);
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                active ? 'bg-brand-600 text-white shadow-sm shadow-brand-900/30' : 'text-slate-300 hover:bg-sidebar-muted hover:text-white'
              }`}
            >
              <Icon />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Footer / account */}
      <div className="border-t border-white/5 p-3">
        <div className="flex items-center gap-3 rounded-xl px-2 py-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 text-sm font-semibold text-white">
            {(session?.admin.name ?? 'A').slice(0, 1)}
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <div className="truncate text-sm font-medium text-white">{session?.admin.name ?? 'Admin'}</div>
            <div className="truncate text-[11px] text-slate-400">{session?.admin.email}</div>
          </div>
          <button
            onClick={signOut}
            title="Sair"
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-sidebar-muted hover:text-white"
          >
            <IconLogout />
          </button>
        </div>
      </div>
    </div>
  );
}
