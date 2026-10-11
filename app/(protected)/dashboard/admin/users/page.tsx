"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Trash2,
  Users,
  ShieldCheck,
  UserRound,
  Store,
  CheckCircle,
  XCircle,
  RefreshCw,
  Filter,
  Mail,
  CalendarDays,
  ArrowUpRight,
  BarChart3,
  X,
} from "lucide-react";

import { getAdminUsers, deleteUser } from "@/features/auth/services/auth";

import { User } from "@/features/auth/types";

type RoleFilter = "ALL" | "ADMIN" | "SELLER" | "USER";
type StatusFilter = "ALL" | "ACTIVE" | "SUSPENDED";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("ALL");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionId, setActionId] = useState<number | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [confirmUser, setConfirmUser] = useState<User | null>(null);

  const loadUsers = async (showRefresh = false) => {
    if (showRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const data = await getAdminUsers();
      setUsers(data ?? []);
    } catch (err) {
      console.error("Failed to load users:", err);
      setError("We couldn't load users. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    void loadUsers();
  }, []);

  useEffect(() => {
    if (!success) return;

    const timeout = window.setTimeout(() => {
      setSuccess("");
    }, 4000);

    return () => window.clearTimeout(timeout);
  }, [success]);

  const handleDelete = async () => {
    if (!confirmUser) return;

    const user = confirmUser;
    const isAdmin = user.role?.toUpperCase() === "ADMIN";

    if (isAdmin) {
      setError("Administrator accounts cannot be deleted from this page.");
      setConfirmUser(null);
      return;
    }

    setActionId(user.id);
    setError("");
    setSuccess("");

    try {
      await deleteUser(user.id);

      setUsers((previous) =>
        previous.filter((existingUser) => existingUser.id !== user.id),
      );

      setConfirmUser(null);
      setSuccess(
        `${user.name || user.email || "User"} was deleted successfully.`,
      );
    } catch (err) {
      console.error("Failed to delete user:", err);
      setError("Failed to delete this user. Please try again.");
      setConfirmUser(null);
    } finally {
      setActionId(null);
    }
  };

  const stats = useMemo(() => {
    const activeUsers = users.filter(
      (user) => user.status?.toLowerCase() !== "suspended",
    ).length;

    return {
      total: users.length,
      active: activeUsers,
      suspended: users.length - activeUsers,
      admins: users.filter((user) => user.role?.toUpperCase() === "ADMIN")
        .length,
      sellers: users.filter((user) => user.role?.toUpperCase() === "SELLER")
        .length,
    };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return users.filter((user) => {
      const name = user.name?.toLowerCase() ?? "";
      const email = user.email?.toLowerCase() ?? "";
      const role = user.role?.toUpperCase() ?? "USER";

      const status =
        user.status?.toLowerCase() === "suspended" ? "SUSPENDED" : "ACTIVE";

      const matchesSearch =
        !query || name.includes(query) || email.includes(query);

      const matchesRole = roleFilter === "ALL" || role === roleFilter;

      const matchesStatus = statusFilter === "ALL" || status === statusFilter;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  const clearFilters = () => {
    setSearch("");
    setRoleFilter("ALL");
    setStatusFilter("ALL");
  };

  const hasFilters =
    search.trim() !== "" || roleFilter !== "ALL" || statusFilter !== "ALL";

  const getRoleStyles = (role?: string) => {
    switch (role?.toUpperCase()) {
      case "ADMIN":
        return "bg-purple-50 text-purple-700 ring-purple-100";
      case "SELLER":
        return "bg-emerald-50 text-emerald-700 ring-emerald-100";
      default:
        return "bg-slate-100 text-slate-600 ring-slate-200";
    }
  };

  const getStatusStyles = (status?: string) => {
    if (status?.toLowerCase() === "suspended") {
      return {
        badge: "bg-red-50 text-red-600 ring-red-100",
        dot: "bg-red-500",
        label: "Suspended",
      };
    }

    return {
      badge: "bg-emerald-50 text-emerald-700 ring-emerald-100",
      dot: "bg-emerald-500",
      label: "Active",
    };
  };

  const statCards = [
    {
      icon: Users,
      label: "Total Users",
      value: stats.total,
      description: "Registered accounts",
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      icon: CheckCircle,
      label: "Active Users",
      value: stats.active,
      description: "Available accounts",
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-700",
    },
    {
      icon: XCircle,
      label: "Suspended",
      value: stats.suspended,
      description: "Restricted accounts",
      iconBg: "bg-red-50",
      iconColor: "text-red-600",
    },
    {
      icon: Store,
      label: "Sellers",
      value: stats.sellers,
      description: "Seller accounts",
      iconBg: "bg-teal-50",
      iconColor: "text-teal-700",
    },
    {
      icon: ShieldCheck,
      label: "Administrators",
      value: stats.admins,
      description: "Platform administrators",
      iconBg: "bg-purple-50",
      iconColor: "text-purple-600",
    },
  ];

  return (
    <div className="min-h-full">
      {/* Page Header */}
      <section className="mb-7 overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 px-5 py-7 text-white shadow-sm sm:px-7 sm:py-8 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15">
                <Users size={17} className="text-emerald-400" />
              </div>

              <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                Admin Center
              </span>
            </div>

            <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
              User Management
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
              Manage user accounts, review platform roles, and monitor account
              activity across your marketplace.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-sm">
            <ShieldCheck size={22} className="text-emerald-400" />

            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Account Management
              </p>

              <p className="mt-1 text-sm font-semibold text-white">
                {stats.total} Registered Accounts
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Notifications */}
      {error && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <XCircle size={18} className="mt-0.5 shrink-0" />

          <p className="flex-1">{error}</p>

          <button
            type="button"
            onClick={() => setError("")}
            className="rounded-lg p-1 transition hover:bg-red-100"
            aria-label="Dismiss error"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mb-5 flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <CheckCircle size={18} className="mt-0.5 shrink-0" />

          <p className="flex-1">{success}</p>

          <button
            type="button"
            onClick={() => setSuccess("")}
            className="rounded-lg p-1 transition hover:bg-emerald-100"
            aria-label="Dismiss success message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <section className="mb-8">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
              Platform Snapshot
            </p>

            <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
              Account Statistics
            </h2>
          </div>

          <button
            type="button"
            onClick={() => void loadUsers(true)}
            disabled={loading || refreshing}
            className="inline-flex w-fit items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />

            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 sm:gap-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5"
              >
                <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-100" />

                <div className="mt-5 h-7 w-20 animate-pulse rounded-lg bg-slate-100" />

                <div className="mt-2 h-3 w-24 animate-pulse rounded bg-slate-100" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 sm:gap-4">
            {statCards.map(
              ({
                icon: Icon,
                label,
                value,
                description,
                iconBg,
                iconColor,
              }) => (
                <div
                  key={label}
                  className="group rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md sm:p-5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBg}`}
                    >
                      <Icon size={18} className={iconColor} />
                    </div>

                    <ArrowUpRight
                      size={15}
                      className="text-slate-300 transition group-hover:text-emerald-500"
                    />
                  </div>

                  <p className="mt-5 truncate text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
                    {value}
                  </p>

                  <p className="mt-1 text-xs font-semibold text-slate-700">
                    {label}
                  </p>

                  <p className="mt-0.5 text-[11px] text-slate-400">
                    {description}
                  </p>
                </div>
              ),
            )}
          </div>
        )}
      </section>

      {/* User Management */}
      <section>
        <div className="mb-4">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            Platform Management
          </p>

          <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
            All Users
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Search accounts, filter by role or status, and manage registered
            users.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          {/* Section Header */}
          <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 sm:text-base">
                  User Directory
                </h3>

                <p className="mt-1 text-xs text-slate-400">
                  {loading
                    ? "Loading user accounts..."
                    : `${filteredUsers.length} ${
                        filteredUsers.length === 1 ? "user" : "users"
                      } found`}
                </p>
              </div>

              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-500">
                <Users size={14} />
                {stats.total} total accounts
              </span>
            </div>

            {/* Search and Filters */}
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_180px_180px_auto]">
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search name or email..."
                  aria-label="Search users by name or email"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                />
              </div>

              <select
                value={roleFilter}
                onChange={(event) =>
                  setRoleFilter(event.target.value as RoleFilter)
                }
                aria-label="Filter users by role"
                className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
              >
                <option value="ALL">All roles</option>
                <option value="ADMIN">Administrators</option>
                <option value="SELLER">Sellers</option>
                <option value="USER">Users / Buyers</option>
              </select>

              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value as StatusFilter)
                }
                aria-label="Filter users by account status"
                className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
              >
                <option value="ALL">All statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="SUSPENDED">Suspended</option>
              </select>

              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-600 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                >
                  <Filter size={15} />
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Loading */}
          {loading ? (
            <div className="space-y-4 p-5 sm:p-6">
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="flex animate-pulse items-center gap-4"
                >
                  <div className="h-11 w-11 shrink-0 rounded-full bg-slate-100" />

                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-36 rounded bg-slate-100" />
                    <div className="h-3 w-48 max-w-full rounded bg-slate-100" />
                  </div>

                  <div className="hidden h-6 w-20 rounded-full bg-slate-100 sm:block" />
                </div>
              ))}
            </div>
          ) : error && users.length === 0 ? (
            <div className="px-5 py-16 text-center sm:px-6">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
                <XCircle size={25} className="text-red-500" />
              </div>

              <h3 className="mt-4 font-bold text-slate-900">
                Unable to load users
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Check your connection and try again.
              </p>

              <button
                type="button"
                onClick={() => void loadUsers()}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
              >
                <RefreshCw size={16} />
                Try again
              </button>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="px-5 py-16 text-center sm:px-6">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-50">
                <UserRound size={25} className="text-slate-300" />
              </div>

              <h3 className="mt-4 font-bold text-slate-900">
                {hasFilters ? "No matching users" : "No users yet"}
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                {hasFilters
                  ? "Try changing your search or filters to find the account you're looking for."
                  : "Registered user accounts will appear here."}
              </p>

              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-4 text-sm font-bold text-emerald-700 transition hover:text-emerald-800"
                >
                  Clear all filters
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50">
                    <tr>
                      {["User", "Role", "Status", "Date Joined", "Actions"].map(
                        (heading) => (
                          <th
                            key={heading}
                            className="whitespace-nowrap px-6 py-4 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500"
                          >
                            {heading}
                          </th>
                        ),
                      )}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredUsers.map((user) => {
                      const isAdmin = user.role?.toUpperCase() === "ADMIN";

                      const isActing = actionId === user.id;
                      const status = getStatusStyles(user.status);

                      return (
                        <tr
                          key={user.id}
                          className="transition hover:bg-slate-50/70"
                        >
                          <td className="px-6 py-4">
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50">
                                <span className="text-sm font-bold text-emerald-700">
                                  {user.name?.charAt(0).toUpperCase() || "U"}
                                </span>
                              </div>

                              <div className="min-w-0">
                                <p className="font-semibold text-slate-800">
                                  {user.name || "Unnamed user"}
                                </p>

                                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                                  <Mail size={12} />
                                  {user.email || "No email"}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${getRoleStyles(user.role)}`}
                            >
                              {user.role?.toLowerCase() || "user"}
                            </span>
                          </td>

                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${status.badge}`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${status.dot}`}
                              />

                              {status.label}
                            </span>
                          </td>

                          <td className="whitespace-nowrap px-6 py-4 text-xs text-slate-500">
                            <span className="inline-flex items-center gap-1.5">
                              <CalendarDays
                                size={14}
                                className="text-slate-400"
                              />

                              {user.createdAt
                                ? new Date(user.createdAt).toLocaleDateString(
                                    "en-GH",
                                  )
                                : "Unknown"}
                            </span>
                          </td>

                          <td className="px-6 py-4">
                            {isAdmin ? (
                              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
                                <ShieldCheck size={14} />
                                Protected
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmUser(user)}
                                disabled={isActing || actionId !== null}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-red-100 bg-white px-3 py-2 text-xs font-bold text-red-600 transition hover:border-red-200 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <Trash2 size={14} />
                                Delete
                              </button>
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
                {filteredUsers.map((user) => {
                  const isAdmin = user.role?.toUpperCase() === "ADMIN";

                  const isActing = actionId === user.id;
                  const status = getStatusStyles(user.status);

                  return (
                    <article key={user.id} className="p-5">
                      <div className="flex items-start gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
                          <span className="text-base font-bold text-emerald-700">
                            {user.name?.charAt(0).toUpperCase() || "U"}
                          </span>
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="break-words font-bold text-slate-900">
                            {user.name || "Unnamed user"}
                          </h3>

                          <p className="mt-1 break-all text-xs text-slate-500">
                            {user.email || "No email"}
                          </p>

                          <div className="mt-3 flex flex-wrap gap-2">
                            <span
                              className={`rounded-full px-2.5 py-1 text-[10px] font-bold capitalize ring-1 ring-inset ${getRoleStyles(user.role)}`}
                            >
                              {user.role?.toLowerCase() || "user"}
                            </span>

                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ring-1 ring-inset ${status.badge}`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${status.dot}`}
                              />

                              {status.label}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
                        <p className="flex items-center gap-1.5 text-xs text-slate-400">
                          <CalendarDays size={13} />
                          Joined{" "}
                          {user.createdAt
                            ? new Date(user.createdAt).toLocaleDateString(
                                "en-GH",
                              )
                            : "Unknown"}
                        </p>

                        {isAdmin ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400">
                            <ShieldCheck size={14} />
                            Protected
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmUser(user)}
                            disabled={isActing || actionId !== null}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-red-100 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Trash2 size={14} />
                            Delete
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          )}

          {/* Footer */}
          {!loading && filteredUsers.length > 0 && (
            <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3.5 sm:px-6">
              <p className="text-xs text-slate-500">
                Showing{" "}
                <span className="font-bold text-slate-700">
                  {filteredUsers.length}
                </span>{" "}
                of{" "}
                <span className="font-bold text-slate-700">{users.length}</span>{" "}
                user accounts
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Delete Confirmation Dialog */}
      {confirmUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && actionId === null) {
              setConfirmUser(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-user-title"
            className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl sm:p-7"
          >
            <div className="flex items-start justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50">
                <Trash2 size={22} className="text-red-600" />
              </div>

              <button
                type="button"
                onClick={() => setConfirmUser(null)}
                disabled={actionId !== null}
                aria-label="Close dialog"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
              >
                <X size={19} />
              </button>
            </div>

            <h2
              id="delete-user-title"
              className="mt-5 text-xl font-black tracking-tight text-slate-900"
            >
              Delete this account?
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              You are about to permanently delete{" "}
              <span className="font-semibold text-slate-800">
                {confirmUser.name || confirmUser.email || "this user"}
              </span>
              . This action cannot be undone.
            </p>

            <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-800">
                {confirmUser.name || "Unnamed user"}
              </p>

              <p className="mt-1 break-all text-xs text-slate-500">
                {confirmUser.email || "No email"}
              </p>

              <span
                className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${getRoleStyles(confirmUser.role)}`}
              >
                {confirmUser.role?.toLowerCase() || "user"}
              </span>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setConfirmUser(null)}
                disabled={actionId !== null}
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => void handleDelete()}
                disabled={actionId !== null}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {actionId === confirmUser.id ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={16} />
                    Confirm deletion
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
