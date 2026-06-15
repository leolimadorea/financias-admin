import { z } from 'zod';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth-server';
import { handle, json, HttpError, preflight } from '@/lib/http';

const createSchema = z.object({
  type: z.enum(['EXPENSE', 'INCOME']),
  categoryId: z.string().min(1),
  desc: z.string().min(1, 'Informe a descrição'),
  amount: z.number().positive('Valor inválido'),
  date: z.string().optional(), // ISO; defaults to now
  recurring: z.boolean().default(false),
  freq: z.string().nullable().optional(),
  day: z.number().int().nullable().optional(),
  note: z.string().nullable().optional(),
});

export function OPTIONS() {
  return preflight();
}

export async function GET(req: Request) {
  return handle(async () => {
    const user = await requireUser(req);
    const sp = new URL(req.url).searchParams;
    const type = sp.get('type');
    const search = sp.get('search')?.trim();
    const limit = sp.get('limit') ? Math.min(Number(sp.get('limit')), 500) : undefined;

    const where: Prisma.TransactionWhereInput = { userId: user.id };
    if (type === 'EXPENSE' || type === 'INCOME') where.type = type;
    if (search) {
      where.OR = [
        { desc: { contains: search } },
        { category: { is: { name: { contains: search } } } },
      ];
    }
    return json(
      await prisma.transaction.findMany({
        where,
        include: { category: true },
        orderBy: { date: 'desc' },
        take: limit,
      }),
    );
  });
}

export async function POST(req: Request) {
  return handle(async () => {
    const user = await requireUser(req);
    const b = createSchema.parse(await req.json());

    // category must belong to the user
    const cat = await prisma.category.findFirst({ where: { id: b.categoryId, userId: user.id } });
    if (!cat) throw new HttpError(400, 'Categoria inválida');

    const tx = await prisma.transaction.create({
      data: {
        userId: user.id,
        categoryId: b.categoryId,
        type: b.type,
        desc: b.desc,
        amount: b.amount,
        date: b.date ? new Date(b.date) : new Date(),
        recurring: b.recurring,
        freq: b.freq ?? null,
        day: b.day ?? null,
        note: b.note ?? null,
      },
      include: { category: true },
    });
    await prisma.user.update({ where: { id: user.id }, data: { lastActiveAt: new Date() } });
    return json(tx, 201);
  });
}
