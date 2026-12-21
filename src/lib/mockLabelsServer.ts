import { db } from './db';
import { normalizeLabel } from './mockLabels';

// Returns the label to actually store for what an admin typed:
//  - empty / non-string  -> null (no label)
//  - matches an existing label ignoring case -> that existing spelling
//  - otherwise -> the tidied-up text
// This is what keeps "kabras north" and "Kabras North" in one group.
export async function canonicalMockLabel(raw: unknown): Promise<string | null> {
  if (typeof raw !== 'string') return null;
  const cleaned = normalizeLabel(raw);
  if (!cleaned) return null;

  const existing = await db.material.findFirst({
    where: { mockLabel: { equals: cleaned, mode: 'insensitive' } },
    select: { mockLabel: true }
  });

  return existing?.mockLabel ?? cleaned;
}
