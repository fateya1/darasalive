// Pure helpers (no database access) — safe to import from client or server code.

// Tidies what an admin typed: trims, collapses repeated spaces, caps the
// length, and capitalises each word if the whole thing was typed in lowercase
// ("kabras north" -> "Kabras North"). Anything already mixed-case is left alone.
export function normalizeLabel(raw: string): string {
  const cleaned = raw.replace(/\s+/g, ' ').trim().slice(0, 80);
  if (!cleaned) return '';
  if (cleaned !== cleaned.toLowerCase()) return cleaned;
  return cleaned
    .split(/([\s-]+)/)
    .map((part) =>
      /^[\s-]+$/.test(part) ? part : part.charAt(0).toUpperCase() + part.slice(1)
    )
    .join('');
}

// URL-friendly version of a label: "Kakamega East" -> "kakamega-east".
export function labelSlug(label: string): string {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Slug used for mocks that have no label assigned yet.
export const UNSPECIFIED_SLUG = 'unspecified';

// "Kabras North" -> "Kabras North Mocks" (without doubling up if it already says mocks).
export function mocksTitle(label: string): string {
  return /mocks?$/i.test(label.trim()) ? label : `${label} Mocks`;
}
