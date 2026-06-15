'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getUsers } from '@/lib/api';
import { useAsync } from '@/lib/use-async';
import { formatCurrency, formatDate, formatRelative } from '@/lib/format';
import type { UserPlan, UserStatus } from '@/lib/types';
import { Avatar, Card, EmptyState, PlanBadge, Spinner, StatusBadge } from '@/components/ui';
import { IconChevronLeft, IconChevronRight, IconSearch } from '@/components/icons';

type SortKey = 'name' | 'createdAt' | 'lastActiveAt' | 'totalBalance' | 'monthlyVolume';
const PAGE_SIZE = 10;

export default function UsersPage() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<UserStatus | ''>('');
  const [plan, setPlan] = useState<UserPlan | ''>('');
  const [sortBy, setSortBy] = useState<SortKey>('createdAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);

  const { data, loading } = useAsync(
    () =>
      getUsers({
        search: search || undefined,
        status: status || undefined,
        plan: plan || undefined,
        sortBy,
        sortDir,
        page,
        pageSize: PAGE_SIZE,
      }),
    [search, status, plan, sortBy, sortDir, page],
  );

  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1;

  function toggleSort(key: SortKey) {
    if (sortBy === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortBy(key);
      setSortDir(key === 'name' ? 'asc' : 'desc');
    }
    setPage(1);
  }

  const sortArrow = (key: SortKey) => (sortBy === key ? (sortDir === 'asc' ? '↑' : '↓') : '');
  const resetPage = () => setPage(1);

  return (
    <div className="animate-in space-y-4">
      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <IconSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              resetPage();
            }}
            placeholder="Buscar por nome, e-mail ou cidade…"
            className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
          />
        </div>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as UserStatus | '');
            resetPage();
          }}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
        >
          <option value="">Todos os status</option>
          <option value="active">Ativo</option>
          <option value="inactive">Inativo</option>
          <option value="suspended">Suspenso</option>
        </select>
        <select
          value={plan}
          onChange={(e) => {
            setPlan(e.target.value as UserPlan | '');
            resetPage();
          }}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
        >
          <option value="">Todos os planos</option>
          <option value="premium">Premium</option>
          <option value="free">Free</option>
        </select>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
                <Th onClick={() => toggleSort('name')}>Usuário {sortArrow('name')}</Th>
                <Th>Status</Th>
                <Th>Plano</Th>
                <Th>Local</Th>
                <Th className="text-right" onClick={() => toggleSort('totalBalance')}>Saldo {sortArrow('totalBalance')}</Th>
                <Th className="text-right" onClick={() => toggleSort('monthlyVolume')}>Volume/mês {sortArrow('monthlyVolume')}</Th>
                <Th onClick={() => toggleSort('lastActiveAt')}>Ativo {sortArrow('lastActiveAt')}</Th>
                <Th onClick={() => toggleSort('createdAt')}>Cadastro {sortArrow('createdAt')}</Th>
                <th className="w-8" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading && !data ? (
                <tr>
                  <td colSpan={9} className="py-16 text-center">
                    <Spinner />
                  </td>
                </tr>
              ) : data && data.items.length === 0 ? (
                <tr>
                  <td colSpan={9}>
                    <EmptyState title="Nenhum usuário encontrado" hint="Ajuste a busca ou os filtros." />
                  </td>
                </tr>
              ) : (
                data?.items.map((u) => (
                  <tr
                    key={u.id}
                    onClick={() => router.push(`/users/${u.id}`)}
                    className="cursor-pointer transition-colors hover:bg-slate-50"
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={u.name} initials={u.initials} size={38} />
                        <div className="min-w-0">
                          <div className="truncate font-medium text-slate-800">{u.name}</div>
                          <div className="truncate text-xs text-slate-400">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3"><StatusBadge status={u.status} /></td>
                    <td className="px-5 py-3"><PlanBadge plan={u.plan} /></td>
                    <td className="px-5 py-3 text-slate-500">{u.city}/{u.state}</td>
                    <td className="px-5 py-3 text-right font-medium text-slate-800 tabular-nums">{formatCurrency(u.totalBalance)}</td>
                    <td className="px-5 py-3 text-right text-slate-600 tabular-nums">{formatCurrency(u.monthlyVolume)}</td>
                    <td className="px-5 py-3 text-slate-500">{formatRelative(u.lastActiveAt)}</td>
                    <td className="px-5 py-3 text-slate-500">{formatDate(u.createdAt)}</td>
                    <td className="px-3 text-slate-300"><IconChevronRight className="h-4 w-4" /></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {data && data.total > 0 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-sm text-slate-500">
            <span>
              {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, data.total)} de {data.total}
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:opacity-40"
                aria-label="Página anterior"
              >
                <IconChevronLeft className="h-4 w-4" />
              </button>
              <span className="px-2 tabular-nums">{page} / {totalPages}</span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:opacity-40"
                aria-label="Próxima página"
              >
                <IconChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

function Th({ children, className = '', onClick }: { children?: React.ReactNode; className?: string; onClick?: () => void }) {
  return (
    <th
      onClick={onClick}
      className={`whitespace-nowrap px-5 py-3 ${onClick ? 'cursor-pointer select-none hover:text-slate-600' : ''} ${className}`}
    >
      {children}
    </th>
  );
}
