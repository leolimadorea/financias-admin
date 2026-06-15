'use client';

import { useState } from 'react';
import Link from 'next/link';
import { getTransactions } from '@/lib/api';
import type { AdminTxQuery } from '@/lib/api';
import { useAsync } from '@/lib/use-async';
import { formatCurrency, formatDateTime } from '@/lib/format';
import type { TxType } from '@/lib/types';
import { Avatar, Badge, Card, EmptyState, Spinner } from '@/components/ui';
import { IconChevronLeft, IconChevronRight, IconSearch } from '@/components/icons';

const PAGE_SIZE = 15;

export default function TransactionsPage() {
  const [search, setSearch] = useState('');
  const [type, setType] = useState<TxType | ''>('');
  const [page, setPage] = useState(1);

  const query: AdminTxQuery = { search: search || undefined, type: type || undefined, page, pageSize: PAGE_SIZE };
  const { data, loading } = useAsync(() => getTransactions(query), [search, type, page]);
  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1;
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
            placeholder="Buscar por usuário, descrição ou categoria…"
            className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
          />
        </div>
        <select
          value={type}
          onChange={(e) => {
            setType(e.target.value as TxType | '');
            resetPage();
          }}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
        >
          <option value="">Todos os tipos</option>
          <option value="income">Entrada</option>
          <option value="expense">Saída</option>
        </select>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
                <th className="px-5 py-3">Usuário</th>
                <th className="px-5 py-3">Categoria</th>
                <th className="px-5 py-3">Descrição</th>
                <th className="px-5 py-3 text-right">Valor</th>
                <th className="px-5 py-3">Tipo</th>
                <th className="px-5 py-3">Data</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading && !data ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center">
                    <Spinner />
                  </td>
                </tr>
              ) : data && data.items.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <EmptyState title="Nenhuma transação encontrada" hint="Ajuste a busca ou os filtros." />
                  </td>
                </tr>
              ) : (
                data?.items.map((t) => {
                  const income = t.type === 'income';
                  return (
                    <tr key={t.id} className="transition-colors hover:bg-slate-50">
                      <td className="px-5 py-3">
                        <Link href={`/users/${t.userId}`} className="flex items-center gap-3 hover:underline">
                          <Avatar name={t.userName} initials={t.userInitials} size={34} />
                          <span className="font-medium text-slate-800">{t.userName}</span>
                        </Link>
                      </td>
                      <td className="px-5 py-3 text-slate-600">{t.category}</td>
                      <td className="px-5 py-3 text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                          {t.desc}
                          {t.recurring && <Badge tone="slate">recorrente</Badge>}
                        </span>
                      </td>
                      <td className={`px-5 py-3 text-right font-semibold tabular-nums ${income ? 'text-emerald-600' : 'text-slate-700'}`}>
                        {income ? '+' : '−'}{formatCurrency(t.amount)}
                      </td>
                      <td className="px-5 py-3">
                        <Badge tone={income ? 'green' : 'slate'}>{income ? 'Entrada' : 'Saída'}</Badge>
                      </td>
                      <td className="px-5 py-3 whitespace-nowrap text-slate-500">{formatDateTime(t.date)}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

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
