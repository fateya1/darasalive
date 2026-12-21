import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MapPin } from 'lucide-react';
import { db } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import MaterialsByTypeBrowser from '@/components/MaterialsByTypeBrowser';
import { labelSlug, mocksTitle, UNSPECIFIED_SLUG } from '@/lib/mockLabels';

export default async function LabelMocksPage({
  params
}: {
  params: { labelSlug: string };
}) {
  const isUnspecified = params.labelSlug === UNSPECIFIED_SLUG;

  // Every stored label whose slug matches the URL (usually exactly one).
  let labels: string[] = [];
  if (!isUnspecified) {
    const rows = await db.material.findMany({
      where: { contentType: { name: 'Mocks' }, mockLabel: { not: null } },
      select: { mockLabel: true },
      distinct: ['mockLabel']
    });
    labels = rows
      .map((r) => r.mockLabel as string)
      .filter((l) => labelSlug(l) === params.labelSlug);
    if (labels.length === 0) notFound();
  }

  const title = isUnspecified ? 'Other mocks' : mocksTitle(labels[0]);

  const session = await getSessionUser();

  const activeSubscription = session
    ? session.role === 'ADMIN'
      ? true
      : await db.subscription.findFirst({
          where: {
            userId: session.userId,
            status: 'ACTIVE',
            endDate: { gt: new Date() }
          },
          orderBy: { createdAt: 'desc' }
        })
    : null;

  const materials = activeSubscription
    ? await db.material.findMany({
        where: {
          contentType: { name: 'Mocks' },
          mockLabel: isUnspecified ? null : { in: labels }
        },
        include: { subject: { include: { educationLevel: true } } },
        orderBy: [{ year: { sort: 'desc', nulls: 'last' } }, { uploadedAt: 'desc' }]
      })
    : [];

  return (
    <main className="max-w-4xl mx-auto px-6 md:px-12 py-16">
      <Link href="/mocks" className="text-sm text-ink/50">
        ← Browse mocks
      </Link>

      <div className="w-12 h-12 rounded-full flex items-center justify-center mt-4 bg-gold">
        <MapPin className="w-6 h-6 text-white" strokeWidth={1.75} />
      </div>
      <h1 className="font-display text-3xl mt-3 mb-10">{title}</h1>

      {!session && (
        <div className="border-l-2 border-gold pl-4 py-2">
          <p className="text-sm text-ink/70">Log in to see what's available.</p>
          <div className="flex gap-4 mt-3 text-sm">
            <Link href="/login" className="border-b border-ink/40 hover:border-gold">
              Log in
            </Link>
            <Link href="/register" className="border-b border-ink/40 hover:border-gold">
              Create an account
            </Link>
          </div>
        </div>
      )}

      {session && !activeSubscription && (
        <div className="border-l-2 border-gold pl-4 py-2">
          <p className="text-sm text-ink/70">
            Your subscription isn't active yet — subscribe to unlock every mock.
          </p>
          <Link
            href="/register"
            className="inline-block mt-3 text-sm border-b border-ink/40 hover:border-gold"
          >
            View plans
          </Link>
        </div>
      )}

      {session && activeSubscription && (
        <>
          {materials.length === 0 ? (
            <p className="text-sm text-ink/60">No mocks uploaded here yet — check back soon.</p>
          ) : (
            <MaterialsByTypeBrowser
              materials={materials.map((m) => ({
                id: m.id,
                title: m.title,
                term: m.term,
                year: m.year,
                subjectName: m.subject.name,
                levelName: m.subject.educationLevel.name
              }))}
            />
          )}
        </>
      )}
    </main>
  );
}
