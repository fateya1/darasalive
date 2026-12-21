'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

// Expects a <datalist id="mock-label-options"> on the page (rendered by
// AdminMaterialsBrowser) so existing labels autocomplete.
export default function MaterialLabelInput({
  materialId,
  label
}: {
  materialId: string;
  label: string | null;
}) {
  const router = useRouter();
  const [value, setValue] = useState(label ?? '');
  const [saving, setSaving] = useState(false);

  async function save() {
    const next = value.trim();
    if (next === (label ?? '')) return;
    setSaving(true);
    await fetch(`/api/materials/${materialId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mockLabel: next || null })
    });
    setSaving(false);
    router.refresh();
  }

  return (
    <input
      list="mock-label-options"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onBlur={save}
      onKeyDown={(e) => {
        if (e.key === 'Enter') e.currentTarget.blur();
      }}
      disabled={saving}
      placeholder="Add mock label"
      aria-label="Mock label"
      className={`w-40 border-b py-1 bg-transparent text-sm focus:border-gold outline-none disabled:opacity-50 ${
        value ? 'border-ink/20' : 'border-terracotta placeholder:text-terracotta/70'
      }`}
    />
  );
}
