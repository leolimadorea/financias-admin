'use client';

import Link from 'next/link';
import { getDashboardMetrics, getTransactions } from '@/lib/api';
import { useAsync } from '@/lib/use-async';
import { formatCompactCurrency, formatCurrency, formatDateTime, formatNumber } from '@/lib/format';
import { AreaChart, BarChart, DonutChart } from '@/components/charts';
import { Avatar, Card, CardHeader, EmptyState, Spinner, StatCard } from '@/components/ui';
import { IconArrowDownRight, IconArrowUpRight, IconRevenue, IconTrendingUp, IconUsers, IconWallet } from '@/components/icons';

export default function DashboardPage() {
  const { data: m, loading } = useAsync(() => getDashboardMetrics(), []);
  const { data: recent } = useAsync(() => getTransactions({ pageSize: 6 }), []);

  if (loading || !m) {
    return (
      <div className="flex h-72 items-center justify-center">
        <Spinner className="h-7 w-7" />
      </div>
    );
  }

  const tail = (n: number) => (arr: { value: number }[]) => arr.slice(-n).map((p) => p.value);
  const last6 = tail(6);

  return (
    <div className="animate-in space-y-6">
      {/* KPI row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Usuários totais"
          value={formatNumber(m.totalUsers)}
          delta={m.userGrowthPct}
          spark={last6(m.userGrowth)}
          sparkColor="#6366f1"
          icon={<IconUsers />}
        />
        <StatCard
          label="Usuários ativos (30d)"
          value={formatNumber(m.activeUsers)}
          delta={(m.activeUsers / m.totalUsers) - 0.72}
          spark={last6(m.userGrowth).map((v) => v * 0.8)}
          sparkColor="#10b981"
          icon={<IconTrendingUp />}
        />
        <StatCard
          label="Receita recorrente (MRR)"
          value={formatCurrency(m.mrr)}
          delta={m.userGrowthPct * 0.9}
          spark={last6(m.revenue)}
          sparkColor="#f59e0b"
          icon={<IconRevenue />}
        />
        <StatCard
          label="Volume do mês"
          value={formatCompactCurrency(m.monthlyVolume)}
          delta={m.volumeGrowthPct}
          spark={last6(m.volume)}
          sparkColor="#0ea5e9"
          icon={<IconWallet />}
        />
      </div>

      {/* Growth + plan mix */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Crescimento de usuários" subtitle="Base acumulada nos últimos 12 meses" />
          <div className="px-3 py-4">
            <AreaChart data={m.userGrowth} color="#6366f1" formatValue={(v) => `${formatNumber(v)} usuários`} />
          </div>
        </Card>
        <Card>
          <CardHeader title="Distribuição de planos" />
          <div className="flex items-center justify-center px-5 py-6">
            <DonutChart
              data={[
                { label: 'Premium', value: m.planBreakdown.find((p) => p.plan === 'premium')?.count ?? 0, color: '#8b5cf6' },
                { label: 'Free', value: m.planBreakdown.find((p) => p.plan === 'free')?.count ?? 0, color: '#cbd5e1' },
              ]}
              centerValue={formatNumber(m.totalUsers)}
              centerLabel="usuários"
            />
          </div>
        </Card>
      </div>

      {/* Volume + recent activity */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Volume de transações" subtitle="Total movimentado por mês" />
          <div className="px-3 py-4">
            <BarChart data={m.volume} color="#10b981" formatValue={(v) => formatCompactCurrency(v)} />
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Atividade recente"
            action={<Link href="/transactions" className="text-xs font-medium text-brand-600 hover:text-brand-700">Ver tudo</Link>}
          />
          <ul className="divide-y divide-slate-100">
            {!recent ? (
              <li className="flex h-40 items-center justify-center"><Spinner /></li>
            ) : recent.items.length === 0 ? (
              <EmptyState title="Sem atividade" />
            ) : (
              recent.items.map((t) => {
                const income = t.type === 'income';
                return (
                  <li key={t.id} className="flex items-center gap-3 px-5 py-3">
                    <Avatar name={t.userName} initials={t.userInitials} size={34} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium text-slate-800">{t.userName}</div>
                      <div className="truncate text-xs text-slate-400">
                        {t.desc} · {formatDateTime(t.date)}
                      </div>
                    </div>
                    <div className={`flex items-center gap-1 text-sm font-semibold tabular-nums ${income ? 'text-emerald-600' : 'text-slate-700'}`}>
                      {income ? <IconArrowUpRight className="h-3.5 w-3.5" /> : <IconArrowDownRight className="h-3.5 w-3.5 text-slate-400" />}
                      {formatCurrency(t.amount)}
                    </div>
                  </li>
                );
              })
            )}
          </ul>
        </Card>
      </div>
    </div>
  );
}
