/** Shared finance helpers: month math + amount coercion. Amounts are reais (numbers). */
import { Prisma } from '@prisma/client';

export const MONTHS_SHORT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

/** Decimal | number | null -> number. */
export function num(v: Prisma.Decimal | number | null | undefined): number {
  if (v == null) return 0;
  return typeof v === 'number' ? v : v.toNumber();
}

/** First day (UTC) of the month `offset` months from `base`. */
export function startOfMonth(base: Date, offset = 0): Date {
  return new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + offset, 1));
}

export function monthKey(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

export function daysInMonth(date: Date): number {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
}

/** Default categories created for every new user so the app is usable immediately. */
export const DEFAULT_CATEGORIES: { name: string; kind: 'EXPENSE' | 'INCOME'; icon: string; color: string }[] = [
  { name: 'Moradia', kind: 'EXPENSE', icon: 'home', color: '#6C7CFF' },
  { name: 'Mercado', kind: 'EXPENSE', icon: 'cart', color: '#2EE6A6' },
  { name: 'Contas & Luz', kind: 'EXPENSE', icon: 'bolt', color: '#FFB020' },
  { name: 'Transporte', kind: 'EXPENSE', icon: 'car', color: '#4DA3FF' },
  { name: 'Saúde', kind: 'EXPENSE', icon: 'heart', color: '#FF7AA8' },
  { name: 'Educação', kind: 'EXPENSE', icon: 'book', color: '#B98CFF' },
  { name: 'Lazer', kind: 'EXPENSE', icon: 'film', color: '#FF9F45' },
  { name: 'Assinaturas', kind: 'EXPENSE', icon: 'repeat', color: '#5BD1E6' },
  { name: 'Restaurantes', kind: 'EXPENSE', icon: 'food', color: '#FF5C5C' },
  { name: 'Salário', kind: 'INCOME', icon: 'wallet', color: '#2EE6A6' },
  { name: 'Freelance', kind: 'INCOME', icon: 'laptop', color: '#4DA3FF' },
  { name: 'Investimentos', kind: 'INCOME', icon: 'trend', color: '#B98CFF' },
  { name: 'Reembolsos', kind: 'INCOME', icon: 'refund', color: '#FFB020' },
  { name: 'Renda extra', kind: 'INCOME', icon: 'gift', color: '#FF9F45' },
];

export function publicUser(u: {
  id: string;
  name: string;
  email: string;
  household: string | null;
  initials: string;
  currency: string;
  role: string;
  plan: string;
}) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    household: u.household,
    initials: u.initials,
    currency: u.currency,
    role: u.role,
    plan: u.plan,
  };
}
