import { prisma } from '@/lib/db';
import { requireAdmin } from '@/lib/auth-server';
import { handle, json, preflight } from '@/lib/http';
import { MONTHS_SHORT, num, startOfMonth } from '@/lib/finance';

const PREMIUM_PRICE = 24.9;

export function OPTIONS() {
  return preflight();
}

export async function GET(req: Request) {
  return handle(async () => {
    await requireAdmin(req);
    const now = new Date();
    const curStart = startOfMonth(now, 0);
    const nextStart = startOfMonth(now, 1);
    const prevStart = startOfMonth(now, -1);
    const thirtyAgo = new Date(now.getTime() - 30 * 86400000);

    const [users, txs] = await Promise.all([
      prisma.user.findMany({ where: { role: 'USER' }, select: { plan: true, status: true, createdAt: true, lastActiveAt: true } }),
      prisma.transaction.findMany({ select: { amount: true, date: true } }),
    ]);

    const totalUsers = users.length || 1;
    const activeUsers = users.filter((u) => u.status === 'ACTIVE' && u.lastActiveAt >= thirtyAgo).length;
    const newUsersThisMonth = users.filter((u) => u.createdAt >= curStart).length;
    const premiumUsers = users.filter((u) => u.plan === 'PREMIUM').length;
    const mrr = premiumUsers * PREMIUM_PRICE;

    const volBetween = (s: Date, e: Date) => txs.filter((t) => t.date >= s && t.date < e).reduce((a, t) => a + num(t.amount), 0);
    const monthlyVolume = volBetween(curStart, nextStart);
    const prevVolume = volBetween(prevStart, curStart);

    const userGrowth = [];
    const revenue = [];
    const volume = [];
    for (let off = -11; off <= 0; off++) {
      const s = startOfMonth(now, off);
      const e = startOfMonth(now, off + 1);
      const label = MONTHS_SHORT[s.getUTCMonth()];
      const month = `${s.getUTCFullYear()}-${String(s.getUTCMonth() + 1).padStart(2, '0')}`;
      const upTo = users.filter((u) => u.createdAt < e);
      userGrowth.push({ month, label, value: upTo.length });
      revenue.push({ month, label, value: upTo.filter((u) => u.plan === 'PREMIUM').length * PREMIUM_PRICE });
      volume.push({ month, label, value: volBetween(s, e) });
    }

    const prevMonthUsers = users.filter((u) => u.createdAt < curStart).length || 1;
    const userGrowthPct = (users.length - prevMonthUsers) / prevMonthUsers;
    const volumeGrowthPct = prevVolume !== 0 ? (monthlyVolume - prevVolume) / prevVolume : 0;
    const churnPct = users.filter((u) => u.status !== 'ACTIVE').length / totalUsers;

    return json({
      totalUsers: users.length,
      activeUsers,
      newUsersThisMonth,
      premiumUsers,
      mrr,
      monthlyVolume,
      userGrowthPct,
      volumeGrowthPct,
      churnPct,
      userGrowth,
      revenue,
      volume,
      planBreakdown: [
        { plan: 'premium', count: premiumUsers },
        { plan: 'free', count: users.length - premiumUsers },
      ],
    });
  });
}
