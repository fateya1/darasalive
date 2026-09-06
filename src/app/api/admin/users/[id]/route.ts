import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

const updateSchema = z.object({
  isActive: z.boolean().optional(),
  role: z.enum(['STUDENT', 'TEACHER', 'ADMIN']).optional()
});

// PATCH /api/admin/users/[id]
// Body: { isActive?: boolean, role?: 'STUDENT' | 'TEACHER' | 'ADMIN' }
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getSessionUser();
  if (!session || session.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Not authorized' }, { status: 401 });
  }

  if (params.id === session.userId) {
    return NextResponse.json(
      { error: 'You cannot change your own account this way.' },
      { status: 400 }
    );
  }

  const parsed = updateSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
  }

  const user = await db.user.update({
    where: { id: params.id },
    data: parsed.data
  });

  return NextResponse.json({ id: user.id, isActive: user.isActive, role: user.role });
}

// DELETE /api/admin/users/[id]
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getSessionUser();
  if (!session || session.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Not authorized' }, { status: 401 });
  }

  if (params.id === session.userId) {
    return NextResponse.json(
      { error: 'You cannot delete your own account.' },
      { status: 400 }
    );
  }

  await db.$transaction([
    db.passwordResetToken.deleteMany({ where: { userId: params.id } }),
    db.subscription.deleteMany({ where: { userId: params.id } }),
    db.user.delete({ where: { id: params.id } })
  ]);

  return NextResponse.json({ ok: true });
}
