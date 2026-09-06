import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { getSessionUser, hashPassword } from '@/lib/auth';

const schema = z.object({ password: z.string().min(6, 'Password must be at least 6 characters') });

// POST /api/admin/users/[id]/set-password
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getSessionUser();
  if (!session || session.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Not authorized' }, { status: 401 });
  }

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid input' },
      { status: 400 }
    );
  }

  const passwordHash = await hashPassword(parsed.data.password);

  await db.user.update({
    where: { id: params.id },
    data: { passwordHash }
  });

  return NextResponse.json({ ok: true });
}
