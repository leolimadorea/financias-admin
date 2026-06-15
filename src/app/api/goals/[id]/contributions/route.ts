import { z } from 'zod';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth-server';
import { handle, json, HttpError, preflight } from '@/lib/http';
import { num } from '@/lib/finance';

const schema = z.object({ amount: z.number().positive('Valor inválido'), date: z.string().optional() });

export function OPTIONS() {
  return preflight();
}

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const user = await requireUser(req);
    const { id } = await ctx.params;
    const b = schema.parse(await req.json());

    const goal = await prisma.goal.findFirst({ where: { id, userId: user.id } });
    if (!goal) throw new HttpError(404, 'Meta não encontrada');

    const [contribution, updated] = await prisma.$transaction([
      prisma.goalContribution.create({ data: { goalId: id, amount: b.amount, date: b.date ? new Date(b.date) : new Date() } }),
      prisma.goal.update({ where: { id }, data: { current: num(goal.current) + b.amount } }),
    ]);
    return json({ contribution, goal: updated }, 201);
  });
}
