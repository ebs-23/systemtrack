"use client";

import { useCallback, useEffect, useState } from "react";
import { KeyRound, ShieldCheck, UserCog, UserPlus } from "lucide-react";
import AppShell from "@/components/AppShell";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ToastProvider";
import { authApi } from "@/services/api";

function ProfileForm({ user, onSaved }) {
  const toast = useToast();
  const [profileForm, setProfileForm] = useState({
    first_name: user?.first_name || "",
    last_name: user?.last_name || "",
    email: user?.email || "",
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await authApi.updateProfile(profileForm);
      await onSaved();
      toast.success("Profile updated", "Administrator details saved.");
    } catch (err) {
      toast.error("Update failed", err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <form
      onSubmit={handleSaveProfile}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
    >
      <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
        <UserCog className="h-5 w-5 text-blue-600" />
        <h2 className="text-base font-semibold text-slate-900">
          Administrator Profile
        </h2>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Username
          </label>
          <input
            type="text"
            readOnly
            value={user?.username || ""}
            className="mt-1 w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-sm text-slate-600"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              First Name
            </label>
            <input
              type="text"
              value={profileForm.first_name}
              onChange={(e) =>
                setProfileForm((p) => ({
                  ...p,
                  first_name: e.target.value,
                }))
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Last Name
            </label>
            <input
              type="text"
              value={profileForm.last_name}
              onChange={(e) =>
                setProfileForm((p) => ({
                  ...p,
                  last_name: e.target.value,
                }))
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Email Address
          </label>
          <input
            type="email"
            value={profileForm.email}
            onChange={(e) =>
              setProfileForm((p) => ({ ...p, email: e.target.value }))
            }
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={savingProfile}
          className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {savingProfile ? "Saving..." : "Save Profile"}
        </button>
      </div>
    </form>
  );
}

export default function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const toast = useToast();

  const [pwForm, setPwForm] = useState({
    current_password: "",
    new_password: "",
  });
  const [savingPw, setSavingPw] = useState(false);

  const [admins, setAdmins] = useState([]);
  const [newAdmin, setNewAdmin] = useState({
    username: "",
    email: "",
    first_name: "",
    last_name: "",
    password: "",
  });
  const [creatingAdmin, setCreatingAdmin] = useState(false);

  const loadAdmins = useCallback(async () => {
    try {
      const res = await authApi.listUsers({ page_size: 50 });
      setAdmins(res?.results || []);
    } catch {
      setAdmins([]);
    }
  }, []);

  useEffect(() => {
    let active = true;
    authApi
      .listUsers({ page_size: 50 })
      .then((res) => {
        if (active) setAdmins(res?.results || []);
      })
      .catch(() => {
        if (active) setAdmins([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setSavingPw(true);
    try {
      await authApi.changePassword(pwForm);
      toast.success("Password updated", "Your administrator password changed.");
      setPwForm({ current_password: "", new_password: "" });
    } catch (err) {
      toast.error("Password change failed", err.message);
    } finally {
      setSavingPw(false);
    }
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    setCreatingAdmin(true);
    try {
      await authApi.createUser({ ...newAdmin, is_staff: true });
      toast.success(
        "Administrator created",
        `Account "${newAdmin.username}" is ready.`
      );
      setNewAdmin({
        username: "",
        email: "",
        first_name: "",
        last_name: "",
        password: "",
      });
      await loadAdmins();
    } catch (err) {
      toast.error("Failed to create administrator", err.message);
    } finally {
      setCreatingAdmin(false);
    }
  };

  return (
    <AppShell
      title="Settings & Security"
      subtitle="Manage your administrator profile, credentials, and authorized IT operators"
    >
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ProfileForm key={user?.id || "anon"} user={user} onSaved={refreshUser} />

          {/* Change Password */}
          <form
            onSubmit={handleChangePassword}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
          >
            <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
              <KeyRound className="h-5 w-5 text-amber-600" />
              <h2 className="text-base font-semibold text-slate-900">
                Update Password
              </h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={pwForm.current_password}
                  onChange={(e) =>
                    setPwForm((p) => ({
                      ...p,
                      current_password: e.target.value,
                    }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  New Password (min 8 chars)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={pwForm.new_password}
                  onChange={(e) =>
                    setPwForm((p) => ({ ...p, new_password: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={savingPw}
                className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
              >
                {savingPw ? "Updating..." : "Change Password"}
              </button>
            </div>
          </form>
        </div>

        {/* Admin Directory & Create New Admin */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-600" />
              <h2 className="text-base font-semibold text-slate-900">
                Authorized IT Administrators
              </h2>
            </div>
            <span className="text-xs text-slate-500">
              API Endpoint:{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono">
                {process.env.NEXT_PUBLIC_API_BASE_URL ||
                  "http://127.0.0.1:8000/api"}
              </code>
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 uppercase text-slate-500">
                  <th className="px-3 py-2.5">Username</th>
                  <th className="px-3 py-2.5">Name</th>
                  <th className="px-3 py-2.5">Email</th>
                  <th className="px-3 py-2.5">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {admins.map((adm) => (
                  <tr key={adm.id}>
                    <td className="px-3 py-2.5 font-mono font-semibold text-slate-900">
                      {adm.username}
                    </td>
                    <td className="px-3 py-2.5 text-slate-700">
                      {adm.first_name} {adm.last_name}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">
                      {adm.email || "—"}
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="rounded-full bg-blue-50 px-2 py-0.5 font-semibold text-blue-700">
                        {adm.is_superuser ? "Superuser" : "IT Staff"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {user?.is_superuser && (
            <form
              onSubmit={handleCreateAdmin}
              className="mt-6 border-t border-slate-100 pt-5"
            >
              <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
                <UserPlus className="h-4 w-4 text-blue-600" />
                Provision New IT Administrator
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
                <input
                  type="text"
                  required
                  placeholder="Username"
                  value={newAdmin.username}
                  onChange={(e) =>
                    setNewAdmin((p) => ({ ...p, username: e.target.value }))
                  }
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  type="email"
                  required
                  placeholder="Email"
                  value={newAdmin.email}
                  onChange={(e) =>
                    setNewAdmin((p) => ({ ...p, email: e.target.value }))
                  }
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="First name"
                  value={newAdmin.first_name}
                  onChange={(e) =>
                    setNewAdmin((p) => ({ ...p, first_name: e.target.value }))
                  }
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  type="password"
                  required
                  minLength={8}
                  placeholder="Password (8+ chars)"
                  value={newAdmin.password}
                  onChange={(e) =>
                    setNewAdmin((p) => ({ ...p, password: e.target.value }))
                  }
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  disabled={creatingAdmin}
                  className="rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {creatingAdmin ? "Creating..." : "Add Admin"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </AppShell>
  );
}
