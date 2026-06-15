import { z } from 'zod';
import { prisma } from '@/lib/db';
import { signToken, verifyPassword } from '@/lib/auth-server';
import { handle, json, HttpError, preflight } from '@/lib/http';
import { publicUser } from '@/lib/finance';

const schema = z.object({
  email: z.string().email('E-mail inválido'),
  password: z.string().min(1, 'Informe a senha'),
});

export function OPTIONS() {
  return preflight();
}

export async function POST(req: Request) {
  return handle(async () => {
    const body = schema.parse(await req.json());
    const email = body.email.toLowerCase().trim();

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await verifyPassword(body.password, user.passwordHash))) {
      throw new HttpError(401, 'E-mail ou senha incorretos');
    }
    if (user.status === 'SUSPENDED') throw new HttpError(403, 'Conta suspensa');

    await prisma.user.update({ where: { id: user.id }, data: { lastActiveAt: new Date() } });
    const token = await signToken({ sub: user.id, role: user.role });
    return json({ token, user: publicUser(user) });
  });
}
