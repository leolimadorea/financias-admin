import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth-server';
import { handle, json, preflight } from '@/lib/http';
import { MONTHS_SHORT, daysInMonth, num, startOfMonth } from '@/lib/finance';
import { enrichGoal } from '../goals/route';

export function OPTIONS() {
  return preflight();
}

export async function GET(req: Request) {
  return handle(async () => {
    const user = await requireUser(req);
    const now = new Date();
    const curStart = startOfMonth(now, 0);
    const nextStart = startOfMonth(now, 1);
    const prevStart = startOfMonth(now, -1);
    const sixStart = startOfMonth(now, -5);

    const txs = await prisma.transaction.findMany({
      where: { userId: user.id, date: { gte: sixStart } },
      include: { category: true },
      orderBy: { date: 'desc' },
    });

    const inRange = (d: Date, s: Date, e: Date) => d >= s && d < e;

    // current month totals + spend by category
    let income = 0;
    let expense = 0;
    const byCat = new Map<string, { categoryId: string; name: string; icon: string; color: string; total: number }>();
    let prevIncome = 0;
    let prevExpense = 0;

    for (const t of txs) {
      const a = num(t.amount);
      const d = t.date;
      if (inRange(d, curStart, nextStart)) {
        if (t.type === 'INCOME') income += a;
        else {
          expense += a;
          const prev = byCat.get(t.categoryId);
          if (prev) prev.total += a;
          else byCat.set(t.categoryId, { categoryId: t.categoryId, name: t.category.name, icon: t.category.icon, color: t.category.color, total: a });
        }
      } else if (inRange(d, prevStart, curStart)) {
        if (t.type === 'INCOME') prevIncome += a;
        else prevExpense += a;
      }
    }

    // 6-month series
    const monthly = [];
    for (let off = -5; off <= 0; off++) {
      const s = startOfMonth(now, off);
      const e = startOfMonth(now, off + 1);
      let mi = 0;
      let me = 0;
      for (const t of txs) {
        if (!inRange(t.date, s, e)) continue;
        if (t.type === 'INCOME') mi += num(t.amount);
        else me += num(t.amount);
      }
      monthly.push({ m: MONTHS_SHORT[s.getUTCMonth()], income: mi, expense: me });
    }

    const spendByCat = [...byCat.values()].sort((a, b) => b.total - a.total);

    // upcoming recurring expenses (dedup by desc), next due from `day`
    const curDay = now.getUTCDate();
    const dim = daysInMonth(now);
    const seen = new Set<string>();
    const upcoming: { id: string; desc: string; amount: number; categoryId: string; icon: string; color: string; dleft: number }[] = [];
    for (const t of txs) {
      if (t.type !== 'EXPENSE' || !t.recurring) continue;
      if (!inRange(t.date, curStart, nextStart)) continue;
      if (seen.has(t.desc)) continue;
      seen.add(t.desc);
      const day = t.day ?? t.date.getUTCDate();
      let dleft = day - curDay;
      if (dleft < 0) dleft += dim;
      if (dleft >= 0 && dleft <= 12) upcoming.push({ id: t.id, desc: t.desc, amount: num(t.amount), categoryId: t.categoryId, icon: t.category.icon, color: t.category.color, dleft });
    }
    upcoming.sort((a, b) => a.dleft - b.dleft);

    // goals enriched with spent (cap types)
    const goalsRaw = await prisma.goal.findMany({ where: { userId: user.id }, include: { contributions: { orderBy: { date: 'asc' } } }, orderBy: { createdAt: 'asc' } });
    const agg = { total: expense, byCat: Object.fromEntries([...byCat.values()].map((c) => [c.categoryId, c.total])) };
    const goals = goalsRaw.map((g) => enrichGoal(g, agg));

    return json({
      user: { name: user.name, household: user.household, initials: user.initials },
      totals: { income, expense, balance: income - expense },
      prevNet: prevIncome - prevExpense,
      spendByCat,
      monthly,
      upcoming: upcoming.slice(0, 4),
      goals,
    });
  });
}
