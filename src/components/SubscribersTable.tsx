'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

interface SubscriberRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  isActive: boolean;
  subscriptionStatus: string | null;
  subscriptionEndDate: string | null;
}

export default function SubscribersTable({ users }: { users: SubscriberRow[] }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [openPasswordFor, setOpenPasswordFor] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.phone.includes(q)
    );
  }, [users, query]);

  async function toggleActive(user: SubscriberRow) {
    setBusyId(user.id);
    await fetch(`/api/admin/users/${user.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !user.isActive })
    });
    setBusyId(null);
    router.refresh();
  }

  async function changeRole(user: SubscriberRow, role: string) {
    setBusyId(user.id);
    await fetch(`/api/admin/users/${user.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role })
    });
    setBusyId(null);
    router.refresh();
  }

  async function handleDelete(user: SubscriberRow) {
    if (
      !confirm(
        `Delete ${user.name} (${user.email})? This removes their account and subscription history permanently.`
      )
    )
      return;
    setBusyId(user.id);
    await fetch(`/api/admin/users/${user.id}`, { method: 'DELETE' });
    setBusyId(null);
    router.refresh();
  }

  async function handleSetPassword(user: SubscriberRow) {
    if (newPassword.length < 6) {
      setMessage('Password must be at least 6 characters.');
      return;
    }
    setBusyId(user.id);
    const res = await fetch(`/api/admin/users/${user.id}/set-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: newPassword })
    });
    setBusyId(null);
    if (res.ok) {
      setMessage(`Password updated for ${user.name}.`);
      setOpenPasswordFor(null);
      setNewPassword('');
    } else {
      setMessage('Failed to update password.');
    }
  }

  return (
    <div>
      <input
        type="text"
        placeholder="Search by name, email, or phone…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full border-b border-ink/20 py-2 bg-transparent focus:border-gold outline-none text-sm mb-6"
      />

      {message && <p className="text-sm text-board mb-4">{message}</p>}

      <div className="divide-y divide-board/10">
        {filtered.map((user) => (
          <div key={user.id} className="py-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-medium text-sm">
                  {user.name}{' '}
                  {!user.isActive && (
                    <span className="text-terracotta text-xs ml-2">Deactivated</span>
                  )}
                </p>
                <p className="text-sm text-ink/50 mt-0.5">
                  {user.email} · {user.phone}
                </p>
                <p className="text-xs text-ink/40 mt-1">
                  Subscription: {user.subscriptionStatus ?? 'none'}
                  {user.subscriptionEndDate ? ` · until ${user.subscriptionEndDate}` : ''}
                </p>
              </div>

              <div className="flex items-center gap-3 text-sm">
                <select
                  value={user.role}
                  onChange={(e) => changeRole(user, e.target.value)}
                  disabled={busyId === user.id}
                  className="border-b border-ink/20 py-1 bg-transparent text-sm focus:border-gold outline-none"
                >
                  <option value="STUDENT">Student</option>
                  <option value="TEACHER">Teacher</option>
                  <option value="ADMIN">Admin</option>
                </select>

                <button
                  onClick={() => toggleActive(user)}
                  disabled={busyId === user.id}
                  className="border-b border-ink/40 hover:border-gold disabled:opacity-50"
                >
                  {user.isActive ? 'Deactivate' : 'Activate'}
                </button>

                <button
                  onClick={() =>
                    setOpenPasswordFor(openPasswordFor === user.id ? null : user.id)
                  }
                  className="border-b border-ink/40 hover:border-gold"
                >
                  Change password
                </button>

                <button
                  onClick={() => handleDelete(user)}
                  disabled={busyId === user.id}
                  className="text-red-600 hover:text-red-700 disabled:opacity-50"
                >
                  Delete
                </button>
              </div>
            </div>

            {openPasswordFor === user.id && (
              <div className="mt-3 flex gap-3 items-center">
                <input
                  type="password"
                  placeholder="New password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="border-b border-ink/20 py-1 bg-transparent text-sm focus:border-gold outline-none"
                />
                <button
                  onClick={() => handleSetPassword(user)}
                  disabled={busyId === user.id}
                  className="bg-gold hover:bg-gold-dark disabled:opacity-50 text-ink px-4 py-1.5 rounded-full text-sm"
                >
                  Save
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
