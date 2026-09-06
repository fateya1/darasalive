import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';

export const SESSION_COOKIE = 'darasalive_session';

const secret = () => new TextEncoder().encode(process.env.JWT_SECRET);

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function createSessionToken(payload: { userId: string; role: string }) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('30d')
    .sign(secret());
}

export async function verifySessionToken(token: string) {
  const { payload } = await jwtVerify(token, secret());
  return payload as { userId: string; role: string };
}

// Server Component / Route Handler helper — reads the session cookie,
// verifies it, then re-checks the user's current state in the database.
// This means an admin deactivating an account (or changing its role)
// takes effect immediately on the user's very next request, rather than
// waiting for their JWT to expire or for them to log out and back in.
export async function getSessionUser() {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;

  let payload: { userId: string; role: string };
  try {
    payload = await verifySessionToken(token);
  } catch {
    return null;
  }

  // Lazy import to avoid a circular dependency at module load time
  // (db.ts doesn't import this file, but keeping this local is cheap
  // insurance and keeps auth.ts's exports usable from edge contexts
  // that never call getSessionUser).
  const { db } = await import('./db');
  const user = await db.user.findUnique({
    where: { id: payload.userId },
    select: { role: true, isActive: true }
  });

  if (!user || !user.isActive) return null;

  return { userId: payload.userId, role: user.role };
}
