/**
 * Admin API client — talks to the Next.js route handlers (same origin).
 * The JWT is read from the localStorage session written by `./auth`.
 */
import type { AdminSession, AdminTransaction, AdminUser, DashboardMetrics, Paginated, UserDetail, UserQuery } from './types';

const STORAGE_KEY = 'financas.admin.session';

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AdminSession).token : null;
  } catch {
    return null;
  }
}

async function authed<T>(path: string): Promise<T> {
  const token = getToken();
  const res = await fetch(path, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error || `Erro ${res.status}`);
  return data as T;
}

/* -------------------------------- auth -------------------------------- */
export async function login(email: string, password: string): Promise<AdminSession> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error || 'Falha ao entrar');
  if (data.user?.role !== 'ADMIN') throw new Error('Acesso restrito a administradores');
  return { token: data.token, admin: { name: data.user.name, email: data.user.email, role: data.user.role } };
}

/* ------------------------------ dashboard ----------------------------- */
export function getDashboardMetrics(): Promise<DashboardMetrics> {
  return authed<DashboardMetrics>('/api/admin/metrics');
}

/* -------------------------------- users ------------------------------- */
export function getUsers(query: UserQuery = {}): Promise<Paginated<AdminUser>> {
  const sp = new URLSearchParams();
  if (query.search) sp.set('search', query.search);
  if (query.status) sp.set('status', query.status.toUpperCase());
  if (query.plan) sp.set('plan', query.plan.toUpperCase());
  if (query.sortBy) sp.set('sortBy', query.sortBy);
  if (query.sortDir) sp.set('sortDir', query.sortDir);
  if (query.page) sp.set('page', String(query.page));
  if (query.pageSize) sp.set('pageSize', String(query.pageSize));
  return authed<Paginated<AdminUser>>(`/api/admin/users?${sp.toString()}`);
}

export function getUser(id: string): Promise<UserDetail | null> {
  return authed<UserDetail>(`/api/admin/users/${id}`).catch((e: Error) => {
    if (e.message.includes('não encontrado')) return null;
    throw e;
  });
}

/* ----------------------------- transactions --------------------------- */
export interface AdminTxQuery {
  search?: string;
  type?: TxFilter;
  page?: number;
  pageSize?: number;
}
type TxFilter = 'income' | 'expense';

export function getTransactions(query: AdminTxQuery = {}): Promise<Paginated<AdminTransaction>> {
  const sp = new URLSearchParams();
  if (query.search) sp.set('search', query.search);
  if (query.type) sp.set('type', query.type.toUpperCase());
  if (query.page) sp.set('page', String(query.page));
  if (query.pageSize) sp.set('pageSize', String(query.pageSize));
  return authed<Paginated<AdminTransaction>>(`/api/admin/transactions?${sp.toString()}`);
}
