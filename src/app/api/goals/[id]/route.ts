import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth-server';
import { handle, json, err, HttpError, preflight } from '@/lib/http';
import { enrichGoal, monthExpense } from '../route';

export function OPTIONS() {
  return preflight();
}

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const user = await requireUser(req);
    const { id } = await ctx.params;
    const goal = await prisma.goal.findFirst({ where: { id, userId: user.id }, include: { contributions: { orderBy: { date: 'asc' } }, category: true } });
    if (!goal) throw new HttpError(404, 'Meta não encontrada');
    return json(enrichGoal(goal, await monthExpense(user.id)));
  });
}

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const user = await requireUser(req);
    const { id } = await ctx.params;
    const r = await prisma.goal.deleteMany({ where: { id, userId: user.id } });
    if (r.count === 0) return err('Meta não encontrada', 404);
    return json({ ok: true });
  });
}
