/** Server-side auth: bcrypt password hashing + jose JWT (HS256). */
import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import type { Role } from '@prisma/client';
import { prisma } from './db';
import { HttpError } from './http';

const SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'dev-insecure-secret-change-me');
const EXPIRES = process.env.JWT_EXPIRES_IN || '30d';

export interface JwtPayload {
  sub: string; // user id
  role: Role;
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}
export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export async function signToken(payload: JwtPayload): Promise<string> {
  return new SignJWT({ role: payload.role })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(EXPIRES)
    .sign(SECRET);
}

export async function verifyToken(token: string): Promise<JwtPayload> {
  const { payload } = await jwtVerify(token, SECRET);
  return { sub: String(payload.sub), role: (payload.role as Role) ?? 'USER' };
}

function bearer(req: Request): string | null {
  const h = req.headers.get('authorization') || req.headers.get('Authorization');
  if (!h) return null;
  const m = h.match(/^Bearer\s+(.+)$/i);
  return m ? m[1] : null;
}

/** Returns the verified payload or null (no throw). */
export async function getAuth(req: Request): Promise<JwtPayload | null> {
  const token = bearer(req);
  if (!token) return null;
  try {
    return await verifyToken(token);
  } catch {
    return null;
  }
}

/** Requires a valid token + an existing user; returns the user row. */
export async function requireUser(req: Request) {
  const auth = await getAuth(req);
  if (!auth) throw new HttpError(401, 'Não autenticado');
  const user = await prisma.user.findUnique({ where: { id: auth.sub } });
  if (!user) throw new HttpError(401, 'Sessão inválida');
  return user;
}

/** Requires a valid token belonging to an ADMIN user. */
export async function requireAdmin(req: Request) {
  const user = await requireUser(req);
  if (user.role !== 'ADMIN') throw new HttpError(403, 'Acesso restrito a administradores');
  return user;
}
