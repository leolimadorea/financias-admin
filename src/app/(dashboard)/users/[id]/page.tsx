'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { getUser } from '@/lib/api';
import { useAsync } from '@/lib/use-async';
import { formatCurrency, formatDate, formatDateTime, formatNumber, formatRelative } from '@/lib/format';
import { AreaChart, DonutChart } from '@/components/charts';
import { Avatar, Card, CardHeader, EmptyState, PlanBadge, Spinner, StatusBadge } from '@/components/ui';
import { IconArrowUpRight, IconChevronLeft } from '@/components/icons';

export default function UserDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const { data, loading } = useAsync(() => getUser(id), [id]);

  if (loading) {
    return (
      <div className="flex h-72 items-center justify-center">
        <Spinner className="h-7 w-7" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-4">
        <BackLink />
        <Card className="p-10">
          <EmptyState title="Usuário não encontrado" hint="Ele pode ter sido removido." />
        </Card>
      </div>
    );
  }

  const { user, recentTransactions, spendTrend, topCategories } = data;

  return (
    <div className="animate-in space-y-6">
      <BackLink />

      {/* Header */}
      <Card className="p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <Avatar name={user.name} initials={user.initials} size={64} />
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-semibold text-slate-900">{user.name}</h2>
              <StatusBadge status={user.status} />
              <PlanBadge plan={user.plan} />
            </div>
            <p className="mt-1 text-sm text-slate-500">{user.email}</p>
            <p className="text-sm text-slate-400">
              {user.city}/{user.state} · Cliente desde {formatDate(user.createdAt)} · Ativo {formatRelative(user.lastActiveAt)}
            </p>
          </div>
        </div>
      </Card>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <MiniStat label="Saldo total" value={formatCurrency(user.totalBalance)} />
        <MiniStat label="Volume mensal" value={formatCurrency(user.monthlyVolume)} />
        <MiniStat label="Transações" value={formatNumber(user.transactionCount)} />
        <MiniStat label="Categorias" value={formatNumber(user.categoriesCount ?? 0)} />
      </div>

      {/* Spend trend + categories */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Movimentação" subtitle="Volume mensal nos últimos 6 meses" />
          <div className="px-3 py-4">
            <AreaChart data={spendTrend} color="#10b981" formatValue={(v) => formatCurrency(v)} />
          </div>
        </Card>
        <Card>
          <CardHeader title="Gastos por categoria" />
          <div className="px-5 py-6">
            {topCategories.length === 0 ? (
              <EmptyState title="Sem gastos registrados" />
            ) : (
              <DonutChart
                data={topCategories.map((c) => ({ label: c.category, value: c.amount, color: c.color }))}
                centerValue={formatNumber(topCategories.length)}
                centerLabel="categorias"
              />
            )}
          </div>
        </Card>
      </div>

      {/* Recent transactions */}
      <div className="grid grid-cols-1 gap-4">
        <Card>
          <CardHeader title="Transações recentes" />
          {recentTransactions.length === 0 ? (
            <EmptyState title="Nenhuma transação" hint="Este usuário ainda não movimentou a conta." />
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentTransactions.map((t) => {
                const income = t.type === 'income';
                return (
                  <li key={t.id} className="flex items-center gap-3 px-5 py-3">
                    <span className={`flex h-9 w-9 items-center justify-center rounded-full ${income ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
                      <IconArrowUpRight className={`h-4 w-4 ${income ? '' : 'rotate-90'}`} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium text-slate-800">{t.desc}</div>
                      <div className="truncate text-xs text-slate-400">{t.category} · {formatDateTime(t.date)}</div>
                    </div>
                    <div className={`text-sm font-semibold tabular-nums ${income ? 'text-emerald-600' : 'text-slate-700'}`}>
                      {income ? '+' : '−'}{formatCurrency(t.amount)}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

function BackLink() {
  return (
    <Link href="/users" className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-700">
      <IconChevronLeft className="h-4 w-4" /> Voltar para usuários
    </Link>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <Card className="p-4">
      <div className="text-xs font-medium text-slate-500">{label}</div>
      <div className="mt-1 text-xl font-semibold text-slate-900 tabular-nums">{value}</div>
    </Card>
  );
}
