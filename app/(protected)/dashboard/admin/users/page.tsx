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
  Clock,
  RefreshCw,
  Filter,
  Mail,
  CalendarDays,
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
  const handleDelete = async (user: User) => {
    const isAdmin = user.role?.toUpperCase() === "ADMIN";
    if (isAdmin) {
      setError("Administrator accounts cannot be deleted from this page.");
      return;
    }
    const confirmed = window.confirm(
      `Are you sure you want to delete ${user.name || user.email || "this user"}? This action cannot be undone.`,
    );
    if (!confirmed) return;
    setActionId(user.id);
    setError("");
    setSuccess("");
    try {
      await deleteUser(user.id);
      setUsers((previous) =>
        previous.filter((existingUser) => existingUser.id !== user.id),
      );
      setSuccess(`${user.name || "User"} was deleted successfully.`);
    } catch (err) {
      console.error("Failed to delete user:", err);
      setError("Failed to delete this user. Please try again.");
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
  const getRoleStyles = (role: string) => {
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
      badge: "bg-green-50 text-green-700 ring-green-100",
      dot: "bg-green-500",
      label: "Active",
    };
  };
  return (
    <div className="min-h-full bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        {/* Header */}
        <section className="relative mb-6 overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-6 shadow-sm sm:p-8">
          <div className="pointer-events-none absolute -right-12 -top-16 h-40 w-40 rounded-full bg-emerald-100/60 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 right-28 h-32 w-32 rounded-full bg-teal-100/50 blur-3xl" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-100">
                <Users size={27} className="text-emerald-700" />
              </div>
              <div>
                <p className="mb-1 text-xs font-bold uppercase tracking-widest text-emerald-700">
                  Platform Management
                </p>
                <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                  User Management
                </h1>
                <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                  Manage user accounts, review platform roles, and monitor
                  account status from one place.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void loadUsers(true)}
              disabled={loading || refreshing}
              className="inline-flex w-fit items-center justify-center gap-2 rounded-xl border border-emerald-100 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </section>
        {/* Stats */}
        <section className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 sm:gap-4">
          <StatCard
            label="Total Users"
            value={stats.total}
            description="Registered accounts"
            icon={<Users size={19} className="text-slate-600" />}
            iconBg="bg-slate-100"
          />
          <StatCard
            label="Active"
            value={stats.active}
            description="Available accounts"
            icon={<CheckCircle size={19} className="text-emerald-600" />}
            iconBg="bg-emerald-50"
          />
          <StatCard
            label="Suspended"
            value={stats.suspended}
            description="Restricted accounts"
            icon={<XCircle size={19} className="text-red-500" />}
            iconBg="bg-red-50"
          />
          <StatCard
            label="Sellers"
            value={stats.sellers}
            description="Seller accounts"
            icon={<Store size={19} className="text-teal-600" />}
            iconBg="bg-teal-50"
          />
          <StatCard
            label="Administrators"
            value={stats.admins}
            description="Platform admins"
            icon={<ShieldCheck size={19} className="text-purple-600" />}
            iconBg="bg-purple-50"
          />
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
              className="font-semibold hover:text-red-900"
              aria-label="Dismiss error"
            >
              ✕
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
              className="font-semibold hover:text-emerald-950"
              aria-label="Dismiss success message"
            >
              ✕
            </button>
          </div>
        )}
        {/* User List */}
        <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          {/* Section Header */}
          <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">All Users</h2>
                <p className="mt-1 text-sm text-slate-500">
                  {loading
                    ? "Loading user accounts..."
                    : `${filteredUsers.length} ${
                        filteredUsers.length === 1 ? "user" : "users"
                      } found`}
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                <Users size={15} />
                {stats.total} total accounts
              </div>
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
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-300 focus:ring-4 focus:ring-emerald-50"
                />
              </div>
              <select
                value={roleFilter}
                onChange={(event) =>
                  setRoleFilter(event.target.value as RoleFilter)
                }
                aria-label="Filter users by role"
                className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-emerald-300 focus:ring-4 focus:ring-emerald-50"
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
                className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-emerald-300 focus:ring-4 focus:ring-emerald-50"
              >
                <option value="ALL">All statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="SUSPENDED">Suspended</option>
              </select>
              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  <Filter size={15} />
                  Clear
                </button>
              )}
            </div>
          </div>
          {/* Loading */}
          {loading ? (
            <div className="px-5 py-16 sm:px-6">
              <div className="flex flex-col items-center justify-center">
                <div className="h-9 w-9 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />
                <p className="mt-4 text-sm font-semibold text-slate-600">
                  Loading users...
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Please wait a moment.
                </p>
              </div>
            </div>
          ) : error && users.length === 0 ? (
            <div className="px-5 py-16 text-center sm:px-6">
              <XCircle size={32} className="mx-auto text-red-400" />
              <h3 className="mt-3 font-bold text-slate-800">
                Unable to load users
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Check your connection and try again.
              </p>
              <button
                type="button"
                onClick={() => void loadUsers()}
                className="mt-4 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
              >
                Try again
              </button>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="px-5 py-16 text-center sm:px-6">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-50">
                <UserRound size={29} className="text-slate-300" />
              </div>
              <h3 className="mt-4 font-bold text-slate-800">
                {hasFilters ? "No matching users" : "No users yet"}
              </h3>
              <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-slate-500">
                {hasFilters
                  ? "Try changing your search or filters to find the account you're looking for."
                  : "Registered user accounts will appear here."}
              </p>
              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-4 text-sm font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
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
                          {/* User */}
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
                          {/* Role */}
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${getRoleStyles(user.role)}`}
                            >
                              {user.role?.toLowerCase() || "user"}
                            </span>
                          </td>
                          {/* Status */}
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
                          {/* Joined */}
                          <td className="whitespace-nowrap px-6 py-4 text-xs text-slate-500">
                            <span className="inline-flex items-center gap-1.5">
                              <CalendarDays
                                size={14}
                                className="text-slate-400"
                              />
                              {user.createdAt
                                ? new Date(user.createdAt).toLocaleDateString()
                                : "Unknown"}
                            </span>
                          </td>
                          {/* Actions */}
                          <td className="px-6 py-4">
                            {isAdmin ? (
                              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
                                <ShieldCheck size={14} />
                                Protected
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => void handleDelete(user)}
                                disabled={isActing || actionId !== null}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {isActing ? (
                                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-red-400 border-t-transparent" />
                                ) : (
                                  <Trash2 size={14} />
                                )}
                                {isActing ? "Deleting..." : "Delete"}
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
                            ? new Date(user.createdAt).toLocaleDateString()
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
                            onClick={() => void handleDelete(user)}
                            disabled={isActing || actionId !== null}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isActing ? (
                              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-red-400 border-t-transparent" />
                            ) : (
                              <Trash2 size={14} />
                            )}
                            {isActing ? "Deleting..." : "Delete"}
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
        </section>
      </div>
    </div>
  );
}
function StatCard({
  label,
  value,
  description,
  icon,
  iconBg,
}: {
  label: string;
  value: number;
  description: string;
  icon: React.ReactNode;
  iconBg: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconBg}`}
        >
          {icon}
        </div>
        <span className="text-right text-[10px] font-semibold uppercase tracking-wide text-slate-400 sm:text-xs">
          {label}
        </span>
      </div>
      <p className="mt-4 text-2xl font-black text-slate-900">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{description}</p>
    </div>
  );
}
