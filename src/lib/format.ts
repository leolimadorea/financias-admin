/** Formatting helpers (pt-BR / BRL). Money is in reais (numbers from the API). */

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const brlCompact = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  notation: 'compact',
  maximumFractionDigits: 1,
});
const num = new Intl.NumberFormat('pt-BR');
const dateFmt = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
const dateTimeFmt = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});

export const formatCurrency = (reais: number) => brl.format(reais);
export const formatCompactCurrency = (reais: number) => brlCompact.format(reais);
export const formatNumber = (n: number) => num.format(n);

export function formatPercent(fraction: number, signed = true): string {
  const pct = fraction * 100;
  const v = `${Math.abs(pct).toFixed(1).replace('.', ',')}%`;
  if (!signed) return v;
  return pct >= 0 ? `+${v}` : `−${v}`;
}

export const formatDate = (iso: string) => dateFmt.format(new Date(iso));
export const formatDateTime = (iso: string) => dateTimeFmt.format(new Date(iso));

/** "há 3 dias", "há 2 meses" — relative to now (real clock is fine for the admin). */
export function formatRelative(iso: string, now: Date = new Date()): string {
  const diffMs = now.getTime() - new Date(iso).getTime();
  const days = Math.floor(diffMs / 86_400_000);
  if (days <= 0) return 'hoje';
  if (days === 1) return 'ontem';
  if (days < 30) return `há ${days} dias`;
  const months = Math.floor(days / 30);
  if (months === 1) return 'há 1 mês';
  if (months < 12) return `há ${months} meses`;
  const years = Math.floor(months / 12);
  return years === 1 ? 'há 1 ano' : `há ${years} anos`;
}
