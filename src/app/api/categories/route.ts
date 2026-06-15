import { z } from 'zod';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth-server';
import { handle, json, preflight } from '@/lib/http';

const createSchema = z.object({
  name: z.string().min(1, 'Informe o nome'),
  kind: z.enum(['EXPENSE', 'INCOME']),
  icon: z.string().default('tag'),
  color: z.string().default('#4DA3FF'),
  cap: z.number().nullable().optional(),
});

export function OPTIONS() {
  return preflight();
}

export async function GET(req: Request) {
  return handle(async () => {
    const user = await requireUser(req);
    const kind = new URL(req.url).searchParams.get('kind');
    const where: Prisma.CategoryWhereInput = { userId: user.id };
    if (kind === 'EXPENSE' || kind === 'INCOME') where.kind = kind;
    return json(await prisma.category.findMany({ where, orderBy: { createdAt: 'asc' } }));
  });
}

export async function POST(req: Request) {
  return handle(async () => {
    const user = await requireUser(req);
    const b = createSchema.parse(await req.json());
    const cat = await prisma.category.create({
      data: { userId: user.id, name: b.name, kind: b.kind, icon: b.icon, color: b.color, cap: b.cap ?? null },
    });
    return json(cat, 201);
  });
}
