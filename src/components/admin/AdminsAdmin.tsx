import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Loader2, Lock, ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import type { Session } from '@supabase/supabase-js';
import {
  AdminDirectoryEntry,
  createAdminUser,
  deleteAdminUser,
  disableAdminAccount,
  listAdminUsers,
  provisionAdminAccount,
  setAdminPassword,
  updateAdminUser,
} from '../../lib/adminApi';

interface AdminsAdminProps {
  session: Session;
  onError: (message: string) => void;
  onStatus: (message: string) => void;
}

export function AdminsAdmin({ session, onError, onStatus }: AdminsAdminProps) {
  const [directory, setDirectory] = useState<AdminDirectoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyEmail, setBusyEmail] = useState<string | null>(null);

  const callerEmail = (session.user.email ?? '').toLowerCase();
  const callerIsMaster =
    directory.find((a) => a.email === callerEmail)?.role === 'master_admin';

  // Forms
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<'admin' | 'master_admin'>('admin');
  const [creating, setCreating] = useState(false);

  const [passwordEmail, setPasswordEmail] = useState('');
  const [passwordValue, setPasswordValue] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const result = await listAdminUsers();
    if (result.error) onError(result.error);
    setDirectory(result.data);
    setLoading(false);
  }, [onError]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setCreating(true);
    // 1. Create the Supabase Auth account (service role via edge function)
    const provisionResult = await provisionAdminAccount({
      email: newEmail,
      fullName: newName,
      password: newPassword,
      role: newRole,
    });
    if (provisionResult.error) {
      setCreating(false);
      onError(provisionResult.error);
      return;
    }
    // 2. Register in the admin directory (RLS-checked RPC; syncs allowlist)
    const dirResult = await createAdminUser({
      email: newEmail,
      fullName: newName,
      role: newRole,
    });
    setCreating(false);
    if (dirResult.error) {
      onError(`Account created, but directory update failed: ${dirResult.error}`);
      return;
    }
    onStatus(`Admin account for ${newEmail.trim().toLowerCase()} created.`);
    setNewEmail('');
    setNewName('');
    setNewPassword('');
    setNewRole('admin');
    load();
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setChangingPassword(true);
    const result = await setAdminPassword({
      email: passwordEmail,
      password: passwordValue,
    });
    setChangingPassword(false);
    if (result.error) {
      onError(result.error);
      return;
    }
    onStatus(`Password updated for ${passwordEmail.trim().toLowerCase()}.`);
    setPasswordEmail('');
    setPasswordValue('');
  };

  const handleToggleActive = async (entry: AdminDirectoryEntry) => {
    setBusyEmail(entry.email);
    const result = await updateAdminUser({
      id: entry.id,
      isActive: !entry.is_active,
    });
    setBusyEmail(null);
    if (result.error) {
      onError(result.error);
      return;
    }
    // Keep the Auth account in sync (sign-out + allowlist removal)
    if (entry.is_active) {
      const disableResult = await disableAdminAccount(entry.email);
      if (disableResult.error) {
        onError(disableResult.error);
        return;
      }
    }
    onStatus(`${entry.full_name} is now ${entry.is_active ? 'inactive' : 'active'}.`);
    load();
  };

  const handleDelete = async (entry: AdminDirectoryEntry) => {
    if (
      !window.confirm(
        `Permanently remove ${entry.full_name} (${entry.email}) as an admin?`
      )
    ) {
      return;
    }
    setBusyEmail(entry.email);
    const result = await deleteAdminUser(entry.id);
    if (result.error) {
      setBusyEmail(null);
      onError(result.error);
      return;
    }
    const disableResult = await disableAdminAccount(entry.email);
    setBusyEmail(null);
    if (disableResult.error) {
      onError(disableResult.error);
      return;
    }
    onStatus(`${entry.full_name} removed from admins.`);
    load();
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-palm" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {callerIsMaster && (
        <div className="grid gap-8 lg:grid-cols-2">
          <form
            onSubmit={handleCreate}
            className="rounded-2xl border border-sand-dark bg-white p-6"
          >
            <h2 className="flex items-center gap-2 font-serif text-2xl text-palm">
              <UserPlus className="h-5 w-5 text-gold" />
              Add Admin
            </h2>
            <div className="mt-4 space-y-3.5">
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Full name *"
                className="w-full rounded-xl border border-sand-dark px-3.5 py-2.5 text-sm outline-none focus:border-palm"
              />
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="Email *"
                className="w-full rounded-xl border border-sand-dark px-3.5 py-2.5 text-sm outline-none focus:border-palm"
              />
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Initial password (min 8 characters) *"
                className="w-full rounded-xl border border-sand-dark px-3.5 py-2.5 text-sm outline-none focus:border-palm"
              />
              <select
                value={newRole}
                onChange={(e) =>
                  setNewRole(e.target.value as 'admin' | 'master_admin')
                }
                className="w-full rounded-xl border border-sand-dark bg-white px-3.5 py-2.5 text-sm outline-none focus:border-palm"
              >
                <option value="admin">Admin</option>
                <option value="master_admin">Master Admin</option>
              </select>
              <button
                type="submit"
                disabled={creating}
                className="inline-flex items-center gap-2 rounded-full bg-palm px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-ivory hover:bg-palm-light disabled:opacity-60"
              >
                {creating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Create Admin Account
              </button>
            </div>
          </form>

          <form
            onSubmit={handleChangePassword}
            className="rounded-2xl border border-sand-dark bg-white p-6"
          >
            <h2 className="flex items-center gap-2 font-serif text-2xl text-palm">
              <Lock className="h-5 w-5 text-gold" />
              Set Any Admin Password
            </h2>
            <p className="mt-1 text-xs text-stone">
              As master admin you can reset any admin's password (including your
              own). Other admins can only change their own.
            </p>
            <div className="mt-4 space-y-3.5">
              <input
                type="email"
                required
                value={passwordEmail}
                onChange={(e) => setPasswordEmail(e.target.value)}
                placeholder="Admin email *"
                className="w-full rounded-xl border border-sand-dark px-3.5 py-2.5 text-sm outline-none focus:border-palm"
              />
              <input
                type="password"
                required
                minLength={8}
                value={passwordValue}
                onChange={(e) => setPasswordValue(e.target.value)}
                placeholder="New password (min 8 characters) *"
                className="w-full rounded-xl border border-sand-dark px-3.5 py-2.5 text-sm outline-none focus:border-palm"
              />
              <button
                type="submit"
                disabled={changingPassword}
                className="inline-flex items-center gap-2 rounded-full bg-palm px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-ivory hover:bg-palm-light disabled:opacity-60"
              >
                {changingPassword && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Update Password
              </button>
            </div>
          </form>
        </div>
      )}

      {!callerIsMaster && (
        <form
          onSubmit={handleChangePassword}
          className="rounded-2xl border border-sand-dark bg-white p-6"
        >
          <h2 className="flex items-center gap-2 font-serif text-2xl text-palm">
            <Lock className="h-5 w-5 text-gold" />
            Change My Password
          </h2>
          <p className="mt-1 text-xs text-stone">
            Signed in as {callerEmail}. Only the master admin can change other
            admins' passwords.
          </p>
          <div className="mt-4 space-y-3.5">
            <input
              type="password"
              required
              minLength={8}
              value={passwordValue}
              onChange={(e) => {
                setPasswordValue(e.target.value);
                setPasswordEmail(callerEmail);
              }}
              placeholder="New password (min 8 characters) *"
              className="w-full rounded-xl border border-sand-dark px-3.5 py-2.5 text-sm outline-none focus:border-palm"
            />
            <button
              type="submit"
              disabled={changingPassword}
              className="inline-flex items-center gap-2 rounded-full bg-palm px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-ivory hover:bg-palm-light disabled:opacity-60"
            >
              {changingPassword && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Update My Password
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-2xl border border-sand-dark bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-sand-dark bg-sand/50 text-xs uppercase tracking-wider text-stone">
            <tr>
              <th className="px-4 py-3">Admin</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              {callerIsMaster && <th className="px-4 py-3 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-sand-dark/60">
            {directory.map((entry) => {
              const isMasterRow = entry.role === 'master_admin';
              const isSelf = entry.email === callerEmail;
              return (
                <tr key={entry.id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 font-medium text-palm">
                      {entry.full_name}
                      {isMasterRow && (
                        <ShieldCheck className="h-4 w-4 text-gold" aria-label="Master admin" />
                      )}
                      {isSelf && (
                        <span className="rounded-full bg-sand px-2 py-0.5 text-[10px] uppercase tracking-wider text-stone">
                          You
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-stone">{entry.email}</div>
                  </td>
                  <td className="px-4 py-3 text-xs uppercase tracking-wider text-stone">
                    {isMasterRow ? 'Master Admin' : 'Admin'}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        entry.is_active
                          ? 'bg-palm/10 text-palm'
                          : 'bg-terracotta/15 text-terracotta'
                      }`}
                    >
                      {entry.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  {callerIsMaster && (
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {!isMasterRow && (
                          <>
                            <button
                              type="button"
                              disabled={busyEmail === entry.email}
                              onClick={() => handleToggleActive(entry)}
                              className="rounded-full border border-sand-dark px-3 py-1 text-xs font-medium text-palm hover:border-palm disabled:opacity-60"
                            >
                              {entry.is_active ? 'Deactivate' : 'Reactivate'}
                            </button>
                            <button
                              type="button"
                              disabled={busyEmail === entry.email}
                              onClick={() => handleDelete(entry)}
                              aria-label={`Remove ${entry.full_name}`}
                              className="rounded-lg p-1.5 text-stone hover:bg-terracotta/10 hover:text-terracotta disabled:opacity-60"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </>
                        )}
                        {isMasterRow && !isSelf && (
                          <span className="text-xs italic text-stone">
                            Protected
                          </span>
                        )}
                        {isMasterRow && isSelf && (
                          <span className="text-xs italic text-stone">
                            Use Set Any Admin Password above
                          </span>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
            {directory.length === 0 && (
              <tr>
                <td colSpan={callerIsMaster ? 4 : 3} className="px-4 py-8 text-center text-sm text-stone">
                  No admin directory entries returned. Confirm you are signed in as
                  a wedding admin.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-stone">
        Master admin protections are enforced by the database: the master account
        can never be deleted, demoted, or deactivated, and non-master admins
        cannot modify the master in any way.
      </p>
    </div>
  );
}
