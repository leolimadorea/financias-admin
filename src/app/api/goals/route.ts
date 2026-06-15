import { z } from 'zod';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth-server';
import { handle, json, HttpError, preflight } from '@/lib/http';
import { num, startOfMonth } from '@/lib/finance';

const goalSchema = z.object({
  type: z.enum(['SAVE', 'CAPCAT', 'CAPTOTAL', 'LESS']),
  name: z.string().min(1, 'Informe o nome da meta'),
  icon: z.string().default('target'),
  color: z.string().default('#4DA3FF'),
  target: z.number().nullable().optional(),
  current: z.number().nullable().optional(),
  deadline: z.string().nullable().optional(),
  monthly: z.number().nullable().optional(),
  cap: z.number().nullable().optional(),
  categoryId: z.string().nullable().optional(),
  alertPct: z.number().int().nullable().optional(),
  reference: z.number().nullable().optional(),
  refLabel: z.string().nullable().optional(),
  reduceTo: z.number().nullable().optional(),
});

/** Compute current-month expense total + per-category totals for cap-goal enrichment. */
export async function monthExpense(userId: string) {
  const now = new Date();
  const rows = await prisma.transaction.findMany({
    where: { userId, type: 'EXPENSE', date: { gte: startOfMonth(now, 0), lt: startOfMonth(now, 1) } },
    select: { categoryId: true, amount: true },
  });
  let total = 0;
  const byCat: Record<string, number> = {};
  for (const r of rows) {
    const a = num(r.amount);
    total += a;
    byCat[r.categoryId] = (byCat[r.categoryId] ?? 0) + a;
  }
  return { total, byCat };
}

export function enrichGoal<T extends { type: string; categoryId: string | null }>(g: T, agg: { total: number; byCat: Record<string, number> }) {
  let spent: number | undefined;
  if (g.type === 'CAPCAT') spent = g.categoryId ? agg.byCat[g.categoryId] ?? 0 : 0;
  else if (g.type === 'CAPTOTAL') spent = agg.total;
  return { ...g, spent };
}

export function OPTIONS() {
  return preflight();
}

export async function GET(req: Request) {
  return handle(async () => {
    const user = await requireUser(req);
    const [goals, agg] = await Promise.all([
      prisma.goal.findMany({ where: { userId: user.id }, include: { contributions: { orderBy: { date: 'asc' } }, category: true }, orderBy: { createdAt: 'asc' } }),
      monthExpense(user.id),
    ]);
    return json(goals.map((g) => enrichGoal(g, agg)));
  });
}

export async function POST(req: Request) {
  return handle(async () => {
    const user = await requireUser(req);
    const b = goalSchema.parse(await req.json());
    if (b.categoryId) {
      const ok = await prisma.category.findFirst({ where: { id: b.categoryId, userId: user.id } });
      if (!ok) throw new HttpError(400, 'Categoria inválida');
    }
    const goal = await prisma.goal.create({
      data: {
        userId: user.id,
        type: b.type,
        name: b.name,
        icon: b.icon,
        color: b.color,
        target: b.target ?? null,
        current: b.current ?? null,
        deadline: b.deadline ? new Date(b.deadline) : null,
        monthly: b.monthly ?? null,
        cap: b.cap ?? null,
        categoryId: b.categoryId ?? null,
        alertPct: b.alertPct ?? null,
        reference: b.reference ?? null,
        refLabel: b.refLabel ?? null,
        reduceTo: b.reduceTo ?? null,
      },
      include: { contributions: true, category: true },
    });
    return json(enrichGoal(goal, await monthExpense(user.id)), 201);
  });
}
