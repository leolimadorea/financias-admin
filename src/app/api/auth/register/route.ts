import { z } from 'zod';
import { prisma } from '@/lib/db';
import { hashPassword, signToken } from '@/lib/auth-server';
import { handle, json, HttpError, preflight } from '@/lib/http';
import { DEFAULT_CATEGORIES, publicUser } from '@/lib/finance';

const schema = z.object({
  name: z.string().min(2, 'Informe seu nome'),
  email: z.string().email('E-mail inválido'),
  password: z.string().min(6, 'Senha muito curta (mín. 6)'),
});

export function OPTIONS() {
  return preflight();
}

export async function POST(req: Request) {
  return handle(async () => {
    const body = schema.parse(await req.json());
    const email = body.email.toLowerCase().trim();
    const name = body.name.trim();

    if (await prisma.user.findUnique({ where: { email } })) throw new HttpError(409, 'E-mail já cadastrado');

    const parts = name.split(/\s+/);
    const initials = (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();

    const user = await prisma.user.create({
      data: {
        email,
        name,
        passwordHash: await hashPassword(body.password),
        initials,
        household: `Família ${parts[parts.length - 1]}`,
        categories: { create: DEFAULT_CATEGORIES },
      },
    });

    const token = await signToken({ sub: user.id, role: user.role });
    return json({ token, user: publicUser(user) });
  });
}
