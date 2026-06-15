import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db';
import { requireAdmin } from '@/lib/auth-server';
import { handle, json, preflight } from '@/lib/http';
import { num, startOfMonth } from '@/lib/finance';

type SortKey = 'name' | 'createdAt' | 'lastActiveAt' | 'totalBalance' | 'monthlyVolume';

export function OPTIONS() {
  return preflight();
}

export async function GET(req: Request) {
  return handle(async () => {
    await requireAdmin(req);
    const sp = new URL(req.url).searchParams;
    const search = sp.get('search')?.trim();
    const status = sp.get('status');
    const plan = sp.get('plan');
    const sortBy = (sp.get('sortBy') as SortKey) || 'createdAt';
    const sortDir = sp.get('sortDir') === 'asc' ? 'asc' : 'desc';
    const page = Math.max(1, Number(sp.get('page')) || 1);
    const pageSize = Math.min(50, Number(sp.get('pageSize')) || 10);

    const where: Prisma.UserWhereInput = { role: 'USER' };
    if (search) where.OR = [{ name: { contains: search } }, { email: { contains: search } }, { city: { contains: search } }];
    if (status === 'ACTIVE' || status === 'INACTIVE' || status === 'SUSPENDED') where.status = status;
    if (plan === 'FREE' || plan === 'PREMIUM') where.plan = plan;

    const usersAll = await prisma.user.findMany({ where });
    const ids = usersAll.map((u) => u.id);

    const now = new Date();
    const curStart = startOfMonth(now, 0);
    const nextStart = startOfMonth(now, 1);

    const [byType, counts, monthAgg] = ids.length
      ? await Promise.all([
          prisma.transaction.groupBy({ by: ['userId', 'type'], where: { userId: { in: ids } }, _sum: { amount: true } }),
          prisma.transaction.groupBy({ by: ['userId'], where: { userId: { in: ids } }, _count: { _all: true } }),
          prisma.transaction.groupBy({ by: ['userId'], where: { userId: { in: ids }, date: { gte: curStart, lt: nextStart } }, _sum: { amount: true } }),
        ])
      : [[], [], []];

    const balance: Record<string, number> = {};
    for (const r of byType) balance[r.userId] = (balance[r.userId] ?? 0) + (r.type === 'INCOME' ? num(r._sum.amount) : -num(r._sum.amount));
    const countMap: Record<string, number> = {};
    for (const r of counts) countMap[r.userId] = r._count._all;
    const monthMap: Record<string, number> = {};
    for (const r of monthAgg) monthMap[r.userId] = num(r._sum.amount);

    let items = usersAll.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      initials: u.initials,
      plan: u.plan.toLowerCase(),
      status: u.status.toLowerCase(),
      city: u.city,
      state: u.state,
      createdAt: u.createdAt,
      lastActiveAt: u.lastActiveAt,
      totalBalance: balance[u.id] ?? 0,
      monthlyVolume: monthMap[u.id] ?? 0,
      transactionCount: countMap[u.id] ?? 0,
    }));

    items.sort((a, b) => {
      let cmp: number;
      if (sortBy === 'name') cmp = a.name.localeCompare(b.name, 'pt-BR');
      else if (sortBy === 'createdAt') cmp = a.createdAt < b.createdAt ? -1 : 1;
      else if (sortBy === 'lastActiveAt') cmp = a.lastActiveAt < b.lastActiveAt ? -1 : 1;
      else cmp = (a[sortBy] as number) - (b[sortBy] as number);
      return sortDir === 'asc' ? cmp : -cmp;
    });

    const total = items.length;
    items = items.slice((page - 1) * pageSize, (page - 1) * pageSize + pageSize);
    return json({ items, total, page, pageSize });
  });
}
