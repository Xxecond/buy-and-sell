"use client";

import { useEffect, useState } from "react";
import {
  Search,
  UserX,
  Trash2,
  Users,
  ShieldCheck,
  UserCheck,
  UserRound,
} from "lucide-react";

import {
  getAdminUsers,
  suspendUser,
  deleteUser,
} from "@/features/auth/services/auth";

type User = {
  _id: string;
  name: string;
  email: string;
  role: string;
  status?: string;
  createdAt: string;
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);

  useEffect(() => {
    getAdminUsers()
      .then((data) => setUsers(data ?? []))
      .finally(() => setLoading(false));
  }, []);

  const handleSuspend = async (id: string) => {
    setActionId(id);

    try {
      await suspendUser(id);

      setUsers((prev) =>
        prev.map((u) =>
          u._id === id
            ? {
                ...u,
                status: u.status === "suspended" ? "active" : "suspended",
              }
            : u,
        ),
      );
    } catch {
      // Keep existing UI behavior
    }

    setActionId(null);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this user? This cannot be undone.")) return;

    setActionId(id);

    try {
      await deleteUser(id);

      setUsers((prev) => prev.filter((u) => u._id !== id));
    } catch {
      // Keep existing UI behavior
    }

    setActionId(null);
  };

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()),
  );

  const totalUsers = users.length;

  const activeUsers = users.filter((u) => u.status !== "suspended").length;

  const suspendedUsers = users.filter((u) => u.status === "suspended").length;

  const adminUsers = users.filter(
    (u) => u.role.toLowerCase() === "admin",
  ).length;

  return (
    <div className="min-h-full bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-7">
          <div className="mb-5">
            <p className="mb-1 text-xs font-bold uppercase tracking-widest text-emerald-700">
              Platform Management
            </p>

            <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
              Users
            </h1>

            <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
              Manage marketplace users, account access, roles, and account
              status.
            </p>
          </div>

          {/* Search */}
          <div className="relative w-full sm:max-w-md">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email..."
              className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-300 focus:ring-4 focus:ring-emerald-50"
            />
          </div>
        </div>

        {/* Stats */}
        {!loading && (
          <div className="mb-7 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {/* Total */}
            <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
                  <Users size={20} className="text-emerald-700" />
                </div>

                <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Total
                </span>
              </div>

              <p className="mt-4 text-2xl font-black text-slate-900">
                {totalUsers}
              </p>

              <p className="mt-1 text-xs text-slate-500">Registered users</p>
            </div>

            {/* Active */}
            <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50">
                  <UserCheck size={20} className="text-green-600" />
                </div>

                <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Active
                </span>
              </div>

              <p className="mt-4 text-2xl font-black text-slate-900">
                {activeUsers}
              </p>

              <p className="mt-1 text-xs text-slate-500">Active accounts</p>
            </div>

            {/* Suspended */}
            <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50">
                  <UserX size={20} className="text-red-500" />
                </div>

                <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Suspended
                </span>
              </div>

              <p className="mt-4 text-2xl font-black text-slate-900">
                {suspendedUsers}
              </p>

              <p className="mt-1 text-xs text-slate-500">Restricted accounts</p>
            </div>

            {/* Admins */}
            <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50">
                  <ShieldCheck size={20} className="text-purple-600" />
                </div>

                <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Admins
                </span>
              </div>

              <p className="mt-4 text-2xl font-black text-slate-900">
                {adminUsers}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Platform administrators
              </p>
            </div>
          </div>
        )}

        {/* Users Section */}
        <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          {/* Section header */}
          <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">All Users</h2>

                <p className="text-sm text-slate-500">
                  {loading
                    ? "Loading users..."
                    : `${filtered.length} ${
                        filtered.length === 1 ? "user" : "users"
                      } found`}
                </p>
              </div>

              {!loading && search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="w-fit text-xs font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
                >
                  Clear search
                </button>
              )}
            </div>
          </div>

          {loading ? (
            /* Loading */
            <div className="px-5 py-16 sm:px-6">
              <div className="flex flex-col items-center justify-center">
                <div className="h-9 w-9 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />

                <p className="mt-4 text-sm font-medium text-slate-600">
                  Loading users...
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Please wait a moment.
                </p>
              </div>
            </div>
          ) : filtered.length === 0 ? (
            /* Empty */
            <div className="px-5 py-16 text-center sm:px-6">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-50">
                <UserRound size={28} className="text-slate-300" />
              </div>

              <h3 className="mt-4 font-bold text-slate-800">No users found</h3>

              <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
                {search
                  ? `No users match "${search}". Try searching with a different name or email.`
                  : "There are currently no users to display."}
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50">
                    <tr>
                      {[
                        "Name",
                        "Email",
                        "Role",
                        "Status",
                        "Joined",
                        "Actions",
                      ].map((heading) => (
                        <th
                          key={heading}
                          className="whitespace-nowrap px-6 py-4 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500"
                        >
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filtered.map((u) => {
                      const isSuspended = u.status === "suspended";
                      const isAdmin = u.role.toLowerCase() === "admin";
                      const isActing = actionId === u._id;

                      return (
                        <tr
                          key={u._id}
                          className="transition hover:bg-slate-50/70"
                        >
                          {/* Name */}
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50">
                                <span className="text-sm font-bold text-emerald-700">
                                  {u.name?.charAt(0).toUpperCase()}
                                </span>
                              </div>

                              <span className="font-semibold text-slate-800">
                                {u.name}
                              </span>
                            </div>
                          </td>

                          {/* Email */}
                          <td className="px-6 py-4 text-slate-500">
                            {u.email}
                          </td>

                          {/* Role */}
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                                isAdmin
                                  ? "bg-purple-50 text-purple-700"
                                  : u.role.toLowerCase() === "seller"
                                    ? "bg-emerald-50 text-emerald-700"
                                    : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {u.role}
                            </span>
                          </td>

                          {/* Status */}
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                                isSuspended
                                  ? "bg-red-50 text-red-600"
                                  : "bg-green-50 text-green-700"
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  isSuspended ? "bg-red-500" : "bg-green-500"
                                }`}
                              />

                              {isSuspended ? "Suspended" : "Active"}
                            </span>
                          </td>

                          {/* Joined */}
                          <td className="whitespace-nowrap px-6 py-4 text-xs text-slate-400">
                            {new Date(u.createdAt).toLocaleDateString()}
                          </td>

                          {/* Actions */}
                          <td className="px-6 py-4">
                            {!isAdmin && (
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleSuspend(u._id)}
                                  disabled={isActing}
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-yellow-200 bg-white px-3 py-1.5 text-xs font-semibold text-yellow-700 transition hover:bg-yellow-50 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  {isActing ? (
                                    <span className="h-3 w-3 animate-spin rounded-full border border-yellow-400 border-t-transparent" />
                                  ) : (
                                    <UserX size={13} />
                                  )}

                                  {isSuspended ? "Unsuspend" : "Suspend"}
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleDelete(u._id)}
                                  disabled={isActing}
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  <Trash2 size={13} />
                                  Delete
                                </button>
                              </div>
                            )}

                            {isAdmin && (
                              <span className="text-xs font-medium text-slate-400">
                                Protected account
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="divide-y divide-slate-100 md:hidden">
                {filtered.map((u) => {
                  const isSuspended = u.status === "suspended";
                  const isAdmin = u.role.toLowerCase() === "admin";
                  const isActing = actionId === u._id;

                  return (
                    <div
                      key={u._id}
                      className="p-5 transition active:bg-slate-50"
                    >
                      {/* User information */}
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50">
                            <span className="font-bold text-emerald-700">
                              {u.name?.charAt(0).toUpperCase()}
                            </span>
                          </div>

                          <div className="min-w-0">
                            <h3 className="truncate font-bold text-slate-800">
                              {u.name}
                            </h3>

                            <p className="mt-0.5 truncate text-xs text-slate-500">
                              {u.email}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
                            isSuspended
                              ? "bg-red-50 text-red-600"
                              : "bg-green-50 text-green-700"
                          }`}
                        >
                          {isSuspended ? "Suspended" : "Active"}
                        </span>
                      </div>

                      {/* Metadata */}
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                            isAdmin
                              ? "bg-purple-50 text-purple-700"
                              : u.role.toLowerCase() === "seller"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {u.role}
                        </span>

                        <span className="rounded-full bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-500">
                          Joined {new Date(u.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      {/* Actions */}
                      {!isAdmin && (
                        <div className="mt-4 grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => handleSuspend(u._id)}
                            disabled={isActing}
                            className="flex items-center justify-center gap-1.5 rounded-xl border border-yellow-200 bg-white px-3 py-2.5 text-xs font-bold text-yellow-700 transition hover:bg-yellow-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isActing ? (
                              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-yellow-400 border-t-transparent" />
                            ) : (
                              <UserX size={15} />
                            )}

                            {isSuspended ? "Unsuspend" : "Suspend"}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(u._id)}
                            disabled={isActing}
                            className="flex items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-2.5 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Trash2 size={15} />
                            Delete
                          </button>
                        </div>
                      )}

                      {isAdmin && (
                        <div className="mt-4 rounded-xl bg-purple-50 px-3 py-2.5 text-center text-xs font-semibold text-purple-700">
                          Protected administrator account
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
