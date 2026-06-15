import { prisma } from '@/lib/db';
import { requireAdmin } from '@/lib/auth-server';
import { handle, json, HttpError, preflight } from '@/lib/http';
import { MONTHS_SHORT, num, startOfMonth } from '@/lib/finance';

export function OPTIONS() {
  return preflight();
}

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    await requireAdmin(req);
    const { id } = await ctx.params;

    const u = await prisma.user.findUnique({ where: { id } });
    if (!u) throw new HttpError(404, 'Usuário não encontrado');

    const [txs, categoriesCount] = await Promise.all([
      prisma.transaction.findMany({ where: { userId: id }, include: { category: true }, orderBy: { date: 'desc' } }),
      prisma.category.count({ where: { userId: id } }),
    ]);

    const now = new Date();
    const curStart = startOfMonth(now, 0);
    const nextStart = startOfMonth(now, 1);

    let income = 0;
    let expense = 0;
    let monthlyVolume = 0;
    const catMap = new Map<string, { category: string; amount: number; color: string }>();
    for (const t of txs) {
      const a = num(t.amount);
      if (t.type === 'INCOME') income += a;
      else {
        expense += a;
        const prev = catMap.get(t.categoryId);
        if (prev) prev.amount += a;
        else catMap.set(t.categoryId, { category: t.category.name, amount: a, color: t.category.color });
      }
      if (t.date >= curStart && t.date < nextStart) monthlyVolume += a;
    }

    const spendTrend = [];
    for (let off = -5; off <= 0; off++) {
      const s = startOfMonth(now, off);
      const e = startOfMonth(now, off + 1);
      const value = txs.filter((t) => t.type === 'EXPENSE' && t.date >= s && t.date < e).reduce((acc, t) => acc + num(t.amount), 0);
      spendTrend.push({ month: `${s.getUTCFullYear()}-${String(s.getUTCMonth() + 1).padStart(2, '0')}`, label: MONTHS_SHORT[s.getUTCMonth()], value });
    }

    const topCategories = [...catMap.values()].sort((a, b) => b.amount - a.amount).slice(0, 5);

    const user = {
      id: u.id,
      name: u.name,
      email: u.email,
      initials: u.initials,
      plan: u.plan.toLowerCase(),
      status: u.status.toLowerCase(),
      city: u.city,
      state: u.state,
      household: u.household,
      createdAt: u.createdAt,
      lastActiveAt: u.lastActiveAt,
      totalBalance: income - expense,
      monthlyVolume,
      transactionCount: txs.length,
      categoriesCount,
    };

    const recentTransactions = txs.slice(0, 12).map((t) => ({
      id: t.id,
      userId: u.id,
      userName: u.name,
      userInitials: u.initials,
      type: t.type.toLowerCase(),
      category: t.category.name,
      desc: t.desc,
      amount: num(t.amount),
      date: t.date,
      recurring: t.recurring,
    }));

    return json({ user, recentTransactions, spendTrend, topCategories });
  });
}
