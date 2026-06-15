import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db';
import { requireAdmin } from '@/lib/auth-server';
import { handle, json, preflight } from '@/lib/http';
import { num } from '@/lib/finance';

export function OPTIONS() {
  return preflight();
}

export async function GET(req: Request) {
  return handle(async () => {
    await requireAdmin(req);
    const sp = new URL(req.url).searchParams;
    const search = sp.get('search')?.trim();
    const type = sp.get('type');
    const page = Math.max(1, Number(sp.get('page')) || 1);
    const pageSize = Math.min(50, Number(sp.get('pageSize')) || 15);

    const where: Prisma.TransactionWhereInput = {};
    if (type === 'EXPENSE' || type === 'INCOME') where.type = type;
    if (search)
      where.OR = [
        { desc: { contains: search } },
        { category: { is: { name: { contains: search } } } },
        { user: { is: { name: { contains: search } } } },
      ];

    const [total, rows] = await Promise.all([
      prisma.transaction.count({ where }),
      prisma.transaction.findMany({
        where,
        include: { user: true, category: true },
        orderBy: { date: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);

    const items = rows.map((t) => ({
      id: t.id,
      userId: t.userId,
      userName: t.user.name,
      userInitials: t.user.initials,
      type: t.type.toLowerCase(),
      category: t.category.name,
      desc: t.desc,
      amount: num(t.amount),
      date: t.date,
      recurring: t.recurring,
    }));

    return json({ items, total, page, pageSize });
  });
}
