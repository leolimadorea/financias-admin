/**
 * Admin-panel domain types — shapes returned by the real API (`./api`).
 * Monetary values are reais (numbers). Enums are lowercased by the API.
 */

export type ISODateString = string;

export type UserStatus = 'active' | 'inactive' | 'suspended';
export type UserPlan = 'free' | 'premium';
export type TxType = 'income' | 'expense';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  initials: string;
  plan: UserPlan;
  status: UserStatus;
  city: string | null;
  state: string | null;
  household?: string | null;
  createdAt: ISODateString;
  lastActiveAt: ISODateString;
  /** All-time income − expense, reais. */
  totalBalance: number;
  /** Money moved in the current month, reais. */
  monthlyVolume: number;
  transactionCount: number;
  categoriesCount?: number;
}

export interface AdminTransaction {
  id: string;
  userId: string;
  userName: string;
  userInitials: string;
  type: TxType;
  category: string;
  desc: string;
  amount: number;
  date: ISODateString;
  recurring: boolean;
}

export interface TimeSeriesPoint {
  month: string; // "2026-06"
  label: string; // "Jun"
  value: number;
}

export interface DashboardMetrics {
  totalUsers: number;
  activeUsers: number;
  newUsersThisMonth: number;
  premiumUsers: number;
  mrr: number;
  monthlyVolume: number;
  userGrowthPct: number;
  volumeGrowthPct: number;
  churnPct: number;
  userGrowth: TimeSeriesPoint[];
  revenue: TimeSeriesPoint[];
  volume: TimeSeriesPoint[];
  planBreakdown: { plan: UserPlan; count: number }[];
}

export interface UserDetail {
  user: AdminUser;
  recentTransactions: AdminTransaction[];
  spendTrend: TimeSeriesPoint[];
  topCategories: { category: string; amount: number; color: string }[];
}

export interface UserQuery {
  search?: string;
  status?: UserStatus;
  plan?: UserPlan;
  sortBy?: 'name' | 'createdAt' | 'lastActiveAt' | 'totalBalance' | 'monthlyVolume';
  sortDir?: 'asc' | 'desc';
  page?: number;
  pageSize?: number;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface AdminSession {
  token: string;
  admin: { name: string; email: string; role: string };
}
