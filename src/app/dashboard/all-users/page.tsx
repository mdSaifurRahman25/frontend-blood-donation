"use client";

import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  MoreVertical,
  Shield,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { PrivateRoute } from "@/components/auth/private-route";
import { apiFetch } from "@/lib/api";
import { getPlatformRoleLabel } from "@/lib/roles";
import { useAuth } from "@/providers/auth-provider";
import type {
  ApiResponse,
  PaginationMeta,
  User,
  UserRole,
  UserStatus,
} from "@/types";

const STATUS_FILTERS: Array<{ label: string; value: "all" | UserStatus }> = [
  { label: "All Users", value: "all" },
  { label: "Active", value: "active" },
  { label: "Blocked", value: "blocked" },
];

function AllUsersContent() {
  const { user: currentUser } = useAuth();
  const [statusFilter, setStatusFilter] = useState<"all" | UserStatus>("all");
  const [page, setPage] = useState(1);
  const [users, setUsers] = useState<User[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (!openMenuId) return;
    function closeMenu() {
      setOpenMenuId(null);
    }
    document.addEventListener("click", closeMenu);
    return () => document.removeEventListener("click", closeMenu);
  }, [openMenuId]);

  useEffect(() => {
    let active = true;
    async function loadUsers() {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: "10",
        });
        if (statusFilter !== "all") params.set("status", statusFilter);

        const res = await apiFetch<ApiResponse<User[]>>(
          `/api/users?${params.toString()}`
        );
        if (active) {
          setUsers(res.data);
          if (res.meta) setMeta(res.meta);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load users."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadUsers();
    return () => {
      active = false;
    };
  }, [page, statusFilter]);

  async function handleStatusUpdate(userId: string, nextStatus: UserStatus) {
    setBusyId(userId);
    setOpenMenuId(null);
    setError(null);
    try {
      const res = await apiFetch<ApiResponse<User>>(
        `/api/users/${userId}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: nextStatus }),
        }
      );
      setUsers((prev) =>
        prev.map((item) => (item._id === userId ? res.data : item))
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update user status."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleRoleUpdate(userId: string, nextRole: UserRole) {
    setBusyId(userId);
    setOpenMenuId(null);
    setError(null);
    try {
      const res = await apiFetch<ApiResponse<User>>(
        `/api/users/${userId}/role`,
        {
          method: "PATCH",
          body: JSON.stringify({ role: nextRole }),
        }
      );
      setUsers((prev) =>
        prev.map((item) => (item._id === userId ? res.data : item))
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update user role."
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-urbanist)] text-3xl font-medium tracking-tight text-zinc-800">
          All Users Management
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Manage platform roles (Member, Platform Volunteer, Super Admin) and block or unblock accounts.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {STATUS_FILTERS.map((tab) => {
          const active = statusFilter === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => {
                setStatusFilter(tab.value);
                setPage(1);
              }}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? "border-rose-600 bg-rose-600 text-white"
                  : "border-zinc-200 bg-white text-zinc-600 hover:bg-slate-50"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-[#fff1f2] px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex h-48 items-center justify-center rounded-2xl border border-slate-200 bg-white">
          <Loader2 className="size-6 animate-spin text-rose-600" />
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-zinc-200 bg-slate-50/70 text-xs font-medium uppercase tracking-wider text-zinc-500">
                <tr>
                  <th className="px-4 py-3.5">User</th>
                  <th className="px-4 py-3.5">Email</th>
                  <th className="px-4 py-3.5">Blood</th>
                  <th className="px-4 py-3.5">Role</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {users.map((u, idx) => {
                  const isSelf = currentUser?._id === u._id;
                  const isBusy = busyId === u._id;
                  const openUpward = users.length > 1 && idx >= users.length - 2;
                  return (
                    <tr key={u._id} className="hover:bg-slate-50/50">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-rose-50 text-xs font-semibold text-rose-700">
                            {u.avatar ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={u.avatar}
                                alt={u.name}
                                className="size-full object-cover"
                              />
                            ) : (
                              u.name.slice(0, 2).toUpperCase()
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-zinc-800">{u.name}</p>
                            <p className="text-xs text-zinc-400">
                              {u.upazila}, {u.district}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-zinc-600">{u.email}</td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex rounded-full border border-rose-200 bg-[#fff1f2] px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                          {u.bloodGroup}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-zinc-700">
                        {getPlatformRoleLabel(u.role)}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${
                            u.status === "active"
                              ? "border-[#a4f4cf] bg-[#ecfdf5] text-[#009767]"
                              : "border-rose-200 bg-[#fff1f2] text-rose-700"
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td className="relative px-4 py-3.5 text-right">
                        <button
                          type="button"
                          disabled={isBusy || isSelf}
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuId((prev) =>
                              prev === u._id ? null : u._id
                            );
                          }}
                          className="inline-flex size-8 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-600 hover:bg-slate-50 disabled:opacity-40"
                          aria-label="User actions"
                        >
                          {isBusy ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : (
                            <MoreVertical className="size-4" />
                          )}
                        </button>

                        {openMenuId === u._id && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className={`absolute right-4 z-30 w-44 rounded-xl border border-slate-200 bg-white p-1.5 text-left ${
                              openUpward ? "bottom-12" : "top-12"
                            }`}
                          >
                            {u.status === "active" ? (
                              <button
                                type="button"
                                onClick={() =>
                                  handleStatusUpdate(u._id, "blocked")
                                }
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-rose-600 hover:bg-[#fff1f2]"
                              >
                                <ShieldAlert className="size-3.5" />
                                Block User
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  handleStatusUpdate(u._id, "active")
                                }
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#009767] hover:bg-[#ecfdf5]"
                              >
                                <ShieldCheck className="size-3.5" />
                                Unblock User
                              </button>
                            )}

                            {u.role !== "donor" && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleRoleUpdate(u._id, "donor")
                                }
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-slate-50"
                              >
                                <UserCheck className="size-3.5 text-emerald-600" />
                                Make Member
                              </button>
                            )}

                            {u.role !== "volunteer" && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleRoleUpdate(u._id, "volunteer")
                                }
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-slate-50"
                              >
                                <UserCheck className="size-3.5 text-sky-600" />
                                Make Platform Volunteer
                              </button>
                            )}

                            {u.role !== "admin" && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleRoleUpdate(u._id, "admin")
                                }
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-slate-50"
                              >
                                <Shield className="size-3.5 text-rose-600" />
                                Make Super Admin
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-zinc-600">
            <span>
              Page <strong>{meta.page}</strong> of{" "}
              <strong>{meta.totalPages}</strong> ({meta.total} users)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="size-3.5" />
                Prev
              </button>
              <button
                type="button"
                disabled={page >= meta.totalPages}
                onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-slate-50 disabled:opacity-40"
              >
                Next
                <ChevronRight className="size-3.5" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default function AllUsersPage() {
  return (
    <PrivateRoute allowedRoles={["admin"]}>
      <AllUsersContent />
    </PrivateRoute>
  );
}
