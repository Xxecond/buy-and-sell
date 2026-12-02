"use client";

import { useEffect, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";

import {
  Search,
  Trash2,
  Users,
  ShieldCheck,
  Store,
  CheckCircle,
  XCircle,
  RefreshCw,
  Filter,
  Mail,
  CalendarDays,
} from "lucide-react";

import Modal from "@/components/ui/Modal";
import HeaderCard from "@/components/cards/AdminHeroCard";

import { getAdminUsers, deleteUser } from "@/features/auth/services/auth";

import { User } from "@/features/auth/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type RoleFilter = "ALL" | "ADMIN" | "SELLER" | "USER";
type StatusFilter = "ALL" | "ACTIVE" | "SUSPENDED";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("ALL");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [confirmUser, setConfirmUser] = useState<User | null>(null);
  const [modalMessage, setModalMessage] = useState("");

  // Fetch users
  const loadUsers = async (refresh = false) => {
    refresh ? setRefreshing(true) : setLoading(true);

    try {
      const data = await getAdminUsers();
      setUsers(data ?? []);
    } catch (error) {
      console.error(error);

      setModalMessage(
        error instanceof Error ? error.message : "Failed to load users.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    void loadUsers();
  }, []);

  // Delete user
  const handleDelete = async () => {
    if (!confirmUser || deleting) return;

    const user = confirmUser;

    setDeleting(true);

    try {
      await deleteUser(user.id);

      setUsers((previous) => previous.filter((item) => item.id !== user.id));

      setConfirmUser(null);
    } catch (error) {
      console.error(error);

      setConfirmUser(null);

      setModalMessage(
        error instanceof Error ? error.message : "Failed to delete user.",
      );
    } finally {
      setDeleting(false);
    }
  };

  // Statistics
  const stats = useMemo(() => {
    const active = users.filter(
      (user) => user.status?.toLowerCase() !== "suspended",
    ).length;

    return {
      total: users.length,
      active,
      suspended: users.length - active,
      sellers: users.filter((user) => user.role?.toUpperCase() === "SELLER")
        .length,
      admins: users.filter((user) => user.role?.toUpperCase() === "ADMIN")
        .length,
    };
  }, [users]);

  // Filter users
  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return users.filter((user) => {
      const matchesSearch =
        user.name?.toLowerCase().includes(query) ||
        user.email?.toLowerCase().includes(query);

      const matchesRole =
        roleFilter === "ALL" || user.role?.toUpperCase() === roleFilter;

      const status =
        user.status?.toLowerCase() === "suspended" ? "SUSPENDED" : "ACTIVE";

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

  // Styles
  const getRoleStyles = (role?: string) => {
    switch (role?.toUpperCase()) {
      case "ADMIN":
        return "bg-purple-50 text-purple-700";

      case "SELLER":
        return "bg-emerald-50 text-emerald-700";

      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  const getStatusStyles = (status?: string) => {
    return status?.toLowerCase() === "suspended"
      ? {
          badge: "bg-red-50 text-red-600",
          dot: "bg-red-500",
          label: "Suspended",
        }
      : {
          badge: "bg-emerald-50 text-emerald-700",
          dot: "bg-emerald-500",
          label: "Active",
        };
  };

  const statCards = [
    {
      label: "Total Users",
      value: stats.total,
      icon: Users,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "Active Users",
      value: stats.active,
      icon: CheckCircle,
      color: "text-emerald-700",
      bg: "bg-emerald-50",
    },
    {
      label: "Suspended",
      value: stats.suspended,
      icon: XCircle,
      color: "text-red-600",
      bg: "bg-red-50",
    },
    {
      label: "Sellers",
      value: stats.sellers,
      icon: Store,
      color: "text-teal-700",
      bg: "bg-teal-50",
    },
    {
      label: "Administrators",
      value: stats.admins,
      icon: ShieldCheck,
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
  ];

  return (
    <div className="min-h-full">
      {/* Header */}
      <HeaderCard
        icon={Users}
        title="User Management"
        description="Manage registered users, account roles and statuses."
        rightContent={
          <button
            type="button"
            onClick={() => void loadUsers(true)}
            disabled={loading || refreshing}
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/15 disabled:opacity-50"
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
            Refresh
          </button>
        }
      />
      {/* Statistics */}
      <section className="mb-8">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {statCards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.label}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4"
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${card.bg}`}
                >
                  <Icon size={19} className={card.color} />
                </div>

                <div className="min-w-0">
                  <p className="text-xl font-bold text-slate-900">
                    {loading ? "—" : card.value}
                  </p>

                  <p className="text-xs font-medium text-slate-500 md:text-sm">
                    {card.label}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Users */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-900">All Users</h2>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          {/* Search and filters */}
          <div className="border-b border-slate-200 p-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_180px_180px_auto]">
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name or email..."
                  className="pl-10"
                />
              </div>
              <Select
                value={roleFilter}
                onValueChange={(value) => setRoleFilter(value as RoleFilter)}
              >
                <SelectTrigger className="w-full rounded-lg border-slate-200 px-3 py-2.5 text-sm text-slate-700">
                  <SelectValue placeholder="All roles" />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="ALL">All roles</SelectItem>
                  <SelectItem value="ADMIN">Administrators</SelectItem>
                  <SelectItem value="SELLER">Sellers</SelectItem>
                  <SelectItem value="USER">Users / Buyers</SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={statusFilter}
                onValueChange={(value) =>
                  setStatusFilter(value as StatusFilter)
                }
              >
                <SelectTrigger className="w-full rounded-lg border-slate-200 px-3 py-2.5 text-sm text-slate-700">
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="ALL">All statuses</SelectItem>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="SUSPENDED">Suspended</SelectItem>
                </SelectContent>
              </Select>

              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <Filter size={15} />
                  Clear
                </button>
              )}
            </div>

            <p className="mt-4 text-xs text-slate-500">
              {loading
                ? "Loading users..."
                : `${filteredUsers.length} users found`}
            </p>
          </div>

          {/* Loading */}
          {loading ? (
            <div className="p-8 text-center text-sm text-slate-400">
              Loading users...
            </div>
          ) : filteredUsers.length === 0 ? (
            /* Empty state */
            <div className="p-12 text-center">
              <Users size={32} className="mx-auto text-slate-300" />

              <p className="mt-3 font-semibold text-slate-700">
                {hasFilters ? "No matching users" : "No users found"}
              </p>

              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-3 text-sm font-semibold text-emerald-700"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-x-auto md:block">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50 hover:bg-slate-50">
                      {["User", "Role", "Status", "Date Joined", "Actions"].map(
                        (heading) => (
                          <TableHead
                            key={heading}
                            className="px-6 py-4 text-left text-xs font-bold uppercase text-slate-500"
                          >
                            {heading}
                          </TableHead>
                        ),
                      )}
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {filteredUsers.map((user) => {
                      const status = getStatusStyles(user.status);
                      const isAdmin = user.role?.toUpperCase() === "ADMIN";

                      return (
                        <TableRow key={user.id} className="hover:bg-slate-50">
                          <TableCell className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 font-bold text-emerald-700">
                                {user.name?.charAt(0).toUpperCase() || "U"}
                              </div>

                              <div>
                                <p className="font-semibold text-slate-800">
                                  {user.name || "Unnamed user"}
                                </p>

                                <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                                  <Mail size={12} />
                                  {user.email || "No email"}
                                </p>
                              </div>
                            </div>
                          </TableCell>

                          <TableCell className="px-6 py-4">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${getRoleStyles(user.role)}`}
                            >
                              {user.role?.toLowerCase() || "user"}
                            </span>
                          </TableCell>

                          <TableCell className="px-6 py-4">
                            <span
                              className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${status.badge}`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${status.dot}`}
                              />
                              {status.label}
                            </span>
                          </TableCell>

                          <TableCell className="px-6 py-4 text-xs text-slate-500">
                            <span className="flex items-center gap-2">
                              <CalendarDays size={14} />

                              {user.createdAt
                                ? new Date(user.createdAt).toLocaleDateString(
                                    "en-GH",
                                  )
                                : "Unknown"}
                            </span>
                          </TableCell>

                          <TableCell className="px-6 py-4">
                            {isAdmin ? (
                              <span className="text-xs font-semibold text-slate-400">
                                Protected
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmUser(user)}
                                disabled={deleting}
                                className="flex items-center gap-2 rounded-lg border border-red-100 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                              >
                                <Trash2 size={14} />
                                Delete
                              </button>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
              {/* Mobile cards */}
              <div className="divide-y divide-slate-100 md:hidden">
                {filteredUsers.map((user) => {
                  const status = getStatusStyles(user.status);
                  const isAdmin = user.role?.toUpperCase() === "ADMIN";

                  return (
                    <article key={user.id} className="p-5">
                      <div className="flex items-start gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 font-bold text-emerald-700">
                          {user.name?.charAt(0).toUpperCase() || "U"}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-slate-900">
                            {user.name || "Unnamed user"}
                          </p>

                          <p className="mt-1 break-all text-xs text-slate-500">
                            {user.email || "No email"}
                          </p>

                          <div className="mt-3 flex flex-wrap gap-2">
                            <span
                              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${getRoleStyles(user.role)}`}
                            >
                              {user.role?.toLowerCase() || "user"}
                            </span>

                            <span
                              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${status.badge}`}
                            >
                              {status.label}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                        <span className="text-xs text-slate-400">
                          Joined{" "}
                          {user.createdAt
                            ? new Date(user.createdAt).toLocaleDateString(
                                "en-GH",
                              )
                            : "Unknown"}
                        </span>

                        {isAdmin ? (
                          <span className="text-xs font-semibold text-slate-400">
                            Protected
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmUser(user)}
                            disabled={deleting}
                            className="flex items-center gap-2 rounded-lg border border-red-100 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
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
            <div className="border-t border-slate-200 bg-slate-50 px-5 py-3 text-xs text-slate-500">
              Showing {filteredUsers.length} of {users.length} users
            </div>
          )}
        </div>
      </section>

      {/* Reusable Modal */}
      {confirmUser && (
        <Modal
          message={`Are you sure you want to permanently delete ${
            confirmUser.name || confirmUser.email || "this user"
          }?`}
          singleButton={false}
          open={true}
          onCancel={() => {
            if (!deleting) setConfirmUser(null);
          }}
          onConfirm={() => void handleDelete()}
        />
      )}

      {modalMessage && (
        <Modal
          message={modalMessage}
          open={true}
          singleButton={true}
          onConfirm={() => setModalMessage("")}
        />
      )}
    </div>
  );
}
