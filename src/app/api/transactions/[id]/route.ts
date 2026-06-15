import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth-server';
import { handle, json, err, HttpError, preflight } from '@/lib/http';

export function OPTIONS() {
  return preflight();
}

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const user = await requireUser(req);
    const { id } = await ctx.params;
    const tx = await prisma.transaction.findFirst({ where: { id, userId: user.id }, include: { category: true } });
    if (!tx) throw new HttpError(404, 'Transação não encontrada');
    return json(tx);
  });
}

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const user = await requireUser(req);
    const { id } = await ctx.params;
    const r = await prisma.transaction.deleteMany({ where: { id, userId: user.id } });
    if (r.count === 0) return err('Transação não encontrada', 404);
    return json({ ok: true });
  });
}
