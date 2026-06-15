/** HTTP helpers for route handlers: Decimal/Date-safe JSON + error shaping + CORS. */
import { Prisma } from '@prisma/client';
import { NextResponse } from 'next/server';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

/** Deep-convert Prisma Decimal -> number and Date -> ISO string for JSON output. */
export function serialize<T>(value: T): T {
  if (value === null || value === undefined) return value;
  if (value instanceof Prisma.Decimal) return value.toNumber() as unknown as T;
  if (value instanceof Date) return value.toISOString() as unknown as T;
  if (Array.isArray(value)) return value.map(serialize) as unknown as T;
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) out[k] = serialize(v);
    return out as T;
  }
  return value;
}

export function json(data: unknown, status = 200): NextResponse {
  return NextResponse.json(serialize(data), { status, headers: CORS });
}

export function err(message: string, status = 400, extra?: Record<string, unknown>): NextResponse {
  return NextResponse.json({ error: message, ...extra }, { status, headers: CORS });
}

/** Thrown by guards; caught by `handle`. */
export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** Wraps a handler: turns HttpError + zod + unknown errors into JSON responses. */
export function handle(fn: () => Promise<NextResponse>): Promise<NextResponse> {
  return fn().catch((e: unknown) => {
    if (e instanceof HttpError) return err(e.message, e.status);
    // zod error shape
    if (e && typeof e === 'object' && 'issues' in e) {
      const issues = (e as { issues: { path: (string | number)[]; message: string }[] }).issues;
      return err('Dados inválidos', 422, { issues });
    }
    console.error('[api] unhandled', e);
    return err('Erro interno do servidor', 500);
  });
}

export function preflight(): NextResponse {
  return new NextResponse(null, { status: 204, headers: CORS });
}
