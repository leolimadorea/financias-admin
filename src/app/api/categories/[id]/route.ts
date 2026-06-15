import { z } from 'zod';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth-server';
import { handle, json, err, HttpError, preflight } from '@/lib/http';

const patchSchema = z.object({
  name: z.string().min(1).optional(),
  icon: z.string().optional(),
  color: z.string().optional(),
  cap: z.number().nullable().optional(),
});

export function OPTIONS() {
  return preflight();
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const user = await requireUser(req);
    const { id } = await ctx.params;
    const b = patchSchema.parse(await req.json());
    const r = await prisma.category.updateMany({ where: { id, userId: user.id }, data: b });
    if (r.count === 0) throw new HttpError(404, 'Categoria não encontrada');
    return json(await prisma.category.findUnique({ where: { id } }));
  });
}

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const user = await requireUser(req);
    const { id } = await ctx.params;
    const r = await prisma.category.deleteMany({ where: { id, userId: user.id } });
    if (r.count === 0) return err('Categoria não encontrada', 404);
    return json({ ok: true });
  });
}
