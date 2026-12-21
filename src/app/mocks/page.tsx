import Link from 'next/link';
import { MapPin } from 'lucide-react';
import { db } from '@/lib/db';
import { COLOR_CLASSES, type ContentTypeStyle } from '@/lib/contentTypeStyles';
import { labelSlug, mocksTitle, UNSPECIFIED_SLUG } from '@/lib/mockLabels';

const PALETTE: ContentTypeStyle['color'][] = [
  'gold',
  'sage',
  'sky',
  'terracotta',
  'plum',
  'teal'
];

export default async function BrowseMocksPage() {
  const groups = await db.material.groupBy({
    by: ['mockLabel'],
    where: { contentType: { name: 'Mocks' } },
    _count: { _all: true }
  });

  // Merge labels that differ only in punctuation/case into one card.
  const merged = new Map<string, { label: string; count: number }>();
  let unspecifiedCount = 0;

  for (const g of groups) {
    if (!g.mockLabel) {
      unspecifiedCount += g._count._all;
      continue;
    }
    const slug = labelSlug(g.mockLabel);
    const existing = merged.get(slug);
    if (existing) existing.count += g._count._all;
    else merged.set(slug, { label: g.mockLabel, count: g._count._all });
  }

  const labels = Array.from(merged.entries())
    .map(([slug, v]) => ({ slug, ...v }))
    .sort((a, b) => a.label.localeCompare(b.label));

  const total = labels.reduce((sum, l) => sum + l.count, 0) + unspecifiedCount;

  return (
    <main className="max-w-4xl mx-auto px-6 md:px-12 py-16">
      <h1 className="font-display text-3xl mb-2">Browse mocks</h1>
      <p className="text-ink/60 mb-10">
        Mock exams grouped by area — pick one to see its mocks across every subject.
      </p>

      {total === 0 ? (
        <p className="text-sm text-ink/60">No mocks have been uploaded yet — check back soon.</p>
      ) : (
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
          {labels.map((l, i) => {
            const classes = COLOR_CLASSES[PALETTE[i % PALETTE.length]];
            return (
              <Link
                key={l.slug}
                href={`/mocks/${l.slug}`}
                className={`group relative bg-chalk border border-board/10 rounded-lg p-6 pt-7 overflow-hidden transition-colors ${classes.border}`}
              >
                <span className={`absolute top-0 left-0 right-0 h-1.5 ${classes.stripe}`} />
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center ${classes.bg}`}
                >
                  <MapPin className={`w-6 h-6 ${classes.text}`} strokeWidth={1.75} />
                </div>
                <p className="font-display text-lg mt-4">{mocksTitle(l.label)}</p>
                <p className="text-sm text-ink/50 mt-1">
                  {l.count} mock{l.count !== 1 ? 's' : ''}
                </p>
              </Link>
            );
          })}

          {unspecifiedCount > 0 && (
            <Link
              href={`/mocks/${UNSPECIFIED_SLUG}`}
              className="group relative bg-chalk border border-board/10 rounded-lg p-6 pt-7 overflow-hidden transition-colors hover:border-ink/40"
            >
              <span className="absolute top-0 left-0 right-0 h-1.5 bg-ink/30" />
              <div className="w-12 h-12 rounded-full flex items-center justify-center bg-ink/30">
                <MapPin className="w-6 h-6 text-white" strokeWidth={1.75} />
              </div>
              <p className="font-display text-lg mt-4">Other mocks</p>
              <p className="text-sm text-ink/50 mt-1">
                {unspecifiedCount} mock{unspecifiedCount !== 1 ? 's' : ''} without a label
              </p>
            </Link>
          )}
        </div>
      )}
    </main>
  );
}
