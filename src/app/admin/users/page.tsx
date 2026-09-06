import Link from 'next/link';
import { db } from '@/lib/db';
import SubscribersTable from '@/components/SubscribersTable';

function formatDate(d: Date | null) {
  if (!d) return null;
  return new Intl.DateTimeFormat('en-KE', { dateStyle: 'medium' }).format(d);
}

// Route protected by src/middleware.ts (ADMIN role only, same as /admin).
export default async function SubscribersPage() {
  const users = await db.user.findMany({
    include: {
      subscriptions: {
        orderBy: { createdAt: 'desc' },
        take: 1,
        include: { plan: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  return (
    <main className="max-w-4xl mx-auto px-6 md:px-12 py-16">
      <Link href="/admin" className="text-sm text-ink/50">
        ← Admin dashboard
      </Link>
      <h1 className="font-display text-3xl mt-4 mb-2">Subscribers</h1>
      <p className="text-ink/60 mb-10">
        {users.length} account{users.length !== 1 ? 's' : ''} registered.
      </p>

      <SubscribersTable
        users={users.map((u) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          phone: u.phone,
          role: u.role,
          isActive: u.isActive,
          subscriptionStatus: u.subscriptions[0]?.status ?? null,
          subscriptionEndDate: formatDate(u.subscriptions[0]?.endDate ?? null)
        }))}
      />
    </main>
  );
}
