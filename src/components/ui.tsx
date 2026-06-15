import { Sparkline } from './charts';
import { formatPercent } from '@/lib/format';
import type { UserPlan, UserStatus } from '@/lib/types';

/* ------------------------------- Avatar ------------------------------- */
const AVATAR_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#0ea5e9', '#8b5cf6', '#ef4444', '#14b8a6'];

function colorFor(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}

export function Avatar({ name, initials, size = 40 }: { name: string; initials: string; size?: number }) {
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white"
      style={{ width: size, height: size, background: colorFor(name), fontSize: size * 0.38 }}
      aria-hidden
    >
      {initials}
    </span>
  );
}

/* ------------------------------- Badge -------------------------------- */
export function Badge({ children, tone = 'slate' }: { children: React.ReactNode; tone?: 'slate' | 'green' | 'amber' | 'red' | 'violet' | 'blue' }) {
  const tones: Record<string, string> = {
    slate: 'bg-slate-100 text-slate-600',
    green: 'bg-emerald-100 text-emerald-700',
    amber: 'bg-amber-100 text-amber-700',
    red: 'bg-rose-100 text-rose-700',
    violet: 'bg-violet-100 text-violet-700',
    blue: 'bg-sky-100 text-sky-700',
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: UserStatus }) {
  const map = {
    active: { tone: 'green' as const, label: 'Ativo', dot: '#10b981' },
    inactive: { tone: 'slate' as const, label: 'Inativo', dot: '#94a3b8' },
    suspended: { tone: 'red' as const, label: 'Suspenso', dot: '#ef4444' },
  };
  const m = map[status];
  return (
    <Badge tone={m.tone}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: m.dot }} />
      {m.label}
    </Badge>
  );
}

export function PlanBadge({ plan }: { plan: UserPlan }) {
  return plan === 'premium' ? <Badge tone="violet">Premium</Badge> : <Badge tone="slate">Free</Badge>;
}

/* -------------------------------- Card -------------------------------- */
export function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-slate-200/70 bg-white shadow-sm ${className}`}>{children}</div>
  );
}

export function CardHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4">
      <div>
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

/* ------------------------------ StatCard ------------------------------ */
export function StatCard({
  label,
  value,
  delta,
  spark,
  sparkColor = '#10b981',
  icon,
}: {
  label: string;
  value: string;
  delta?: number;
  spark?: number[];
  sparkColor?: string;
  icon?: React.ReactNode;
}) {
  const up = (delta ?? 0) >= 0;
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-500">{label}</span>
        {icon && <span className="text-slate-300">{icon}</span>}
      </div>
      <div className="mt-2 flex items-end justify-between gap-3">
        <div>
          <div className="text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">{value}</div>
          {delta != null && (
            <div className={`mt-1 inline-flex items-center gap-1 text-xs font-medium ${up ? 'text-emerald-600' : 'text-rose-600'}`}>
              <span>{up ? '▲' : '▼'}</span>
              {formatPercent(delta)}
              <span className="text-slate-400">vs. mês ant.</span>
            </div>
          )}
        </div>
        {spark && spark.length > 1 && <Sparkline data={spark} color={sparkColor} />}
      </div>
    </Card>
  );
}

/* ------------------------------ Spinner ------------------------------- */
export function Spinner({ className = '' }: { className?: string }) {
  return (
    <span
      className={`inline-block h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-brand-600 ${className}`}
      role="status"
      aria-label="Carregando"
    />
  );
}

/* ----------------------------- EmptyState ----------------------------- */
export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-1 py-16 text-center">
      <p className="text-sm font-medium text-slate-600">{title}</p>
      {hint && <p className="text-xs text-slate-400">{hint}</p>}
    </div>
  );
}
