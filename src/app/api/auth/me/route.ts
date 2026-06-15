import { requireUser } from '@/lib/auth-server';
import { handle, json, preflight } from '@/lib/http';
import { publicUser } from '@/lib/finance';

export function OPTIONS() {
  return preflight();
}

export async function GET(req: Request) {
  return handle(async () => {
    const user = await requireUser(req);
    return json({ user: publicUser(user) });
  });
}
