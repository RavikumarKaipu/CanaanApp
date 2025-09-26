import React, { useEffect, useState, useMemo, useCallback } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";
import { API } from "../../api";

// ----- Types -----
type Pet = {
  id: number;
  name: string;
  breed?: string | null;
  birthday?: string | null;
  gender?: string | null;
  spayed?: string | null;
  weight?: string | null;
  photo?: string | null;
  color?: string | null;
  favFood?: string | null;
  favActivity?: string | null;
  userId: number;
};

type Profile = {
  id: number;
  fullName: string;
  phone?: string | null;
  address?: string | null;
  userId: number;
};

type User = {
  id: number;
  username: string;
  email: string;
  role: "USER" | "ADMIN" | "STAFF";
  createdAt: string;
  updatedAt: string;
  profile?: Profile | null;
  pets?: Pet[];
};


const formatDate = (iso?: string) => {
  if (!iso) return "-";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
};

// ----- Small components -----
const SkeletonRow = () => (
  <div className="animate-pulse flex gap-4 p-4 items-center border-b">
    <div className="w-12 h-12 rounded-full bg-slate-200" />
    <div className="flex-1">
      <div className="h-4 bg-slate-200 rounded w-1/3 mb-2" />
      <div className="h-3 bg-slate-200 rounded w-1/2" />
    </div>
    <div className="w-24 h-6 bg-slate-200 rounded" />
  </div>
);

const Badge = ({ children }: { children: React.ReactNode }) => (
  <span className="inline-flex items-center text-xs px-2 py-1 rounded-full bg-indigo-50 text-indigo-700">
    {children}
  </span>
);

// ----- Admin component -----
export default function Admin() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // UI state
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<User | null>(null);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  

  // Fetch users
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get<User[]>(API.getUsers());
      setUsers(res.data || []);
    } catch (err: any) {
      console.error("fetchUsers error", err);
      setError(
        err?.response?.data?.error || err.message || "Failed to fetch users"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Derived filtered list (memoized for performance)
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.username.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.profile?.fullName || "").toLowerCase().includes(q)
    );
  }, [users, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = useMemo(
    () => filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filtered, page]
  );

  // View details
  const openDetails = (u: User) => setSelected(u);
  const closeDetails = () => setSelected(null);

  // Update profile
  const saveProfile = async (userId: number, updates: Partial<Profile>) => {
    setIsSaving(true);
    try {
      await axios.put(API.saveUser(userId), updates);
      setUsers((prev) =>
  prev.map((p) =>
    p.id === userId
      ? {
          ...p,
          profile: {
            id: p.profile?.id || 0,
            userId: p.profile?.userId || p.id,
            fullName: updates.fullName || p.profile?.fullName || "",
            phone: updates.phone ?? p.profile?.phone ?? null,
            address: updates.address ?? p.profile?.address ?? null,
          },
        }
      : p
  )
);
    } catch (err) {
      console.error("saveProfile error", err);
      alert("Failed to save");
    } finally {
      setIsSaving(false);
    }
  };

  // Update role
  const updateRole = async (userId: number, newRole: User["role"]) => {
    try {
      await axios.put(API.updateUserRole(userId), { role: newRole });
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
      );
      if (selected?.id === userId) {
        setSelected({ ...selected, role: newRole });
      }
    } catch (err) {
      console.error("updateRole error", err);
      alert("Failed to update role");
    }
  };

  // Delete user
  const deleteUser = async (userId: number) => {
    const accepted = window.confirm(
      "Permanently delete this user and their data?"
    );
    if (!accepted) return;
    setDeletingId(userId);
    const old = users;
    setUsers((prev) => prev.filter((u) => u.id !== userId));
    try {
      await axios.delete(API.deleteUser(userId));
    } catch (err) {
      console.error("deleteUser error", err);
      alert("Failed to delete user. Reverting UI.");
      setUsers(old);
    } finally {
      setDeletingId(null);
    }
  };

  // Row
  const Row = React.memo(({ user }: { user: User }) => {
    return (
      <div className="flex items-center gap-4 p-4 border-b hover:bg-slate-50 transition">
        <div className="w-12 h-12 flex-shrink-0 rounded-full bg-gradient-to-br from-indigo-400 to-pink-400 flex items-center justify-center text-white font-semibold">
          {user.username.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <div className="text-sm font-medium truncate">
              {user.profile?.fullName || user.username}
            </div>
            <div className="text-xs text-slate-500 truncate">{user.email}</div>
          </div>
          <div className="text-xs text-slate-400 mt-1">
            Joined: {formatDate(user.createdAt)}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge>{user.role}</Badge>
          <button
            onClick={() => openDetails(user)}
            className="px-3 py-1 rounded-lg border hover:bg-white/50"
          >
            View
          </button>
          {user.role !== "ADMIN" && (
    <button
      onClick={() => deleteUser(user.id)}
      className={clsx(
        "px-3 py-1 rounded-lg border",
        deletingId === user.id ? "opacity-50 pointer-events-none" : ""
      )}
    >
      Delete
    </button>
  )}
        </div>
      </div>
    );
  });

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold leading-tight ">Admin Dashboard</h1>
          <p className="text-sm text-slate-500">
            Manage users, profiles, roles, and pets.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name, email or username..."
            className="px-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
          />
          <button
            onClick={fetchUsers}
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white shadow hover:brightness-105"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Users list */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b flex items-center justify-between">
          <div className="text-sm text-slate-600">Users ({users.length})</div>
          <div className="text-sm text-slate-500">
            Showing {filtered.length} results
          </div>
        </div>

        <div className="divide-y">
          {loading ? (
            <div>
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonRow key={i} />
              ))}
            </div>
          ) : error ? (
            <div className="p-6 text-center text-red-600">{error}</div>
          ) : filtered.length === 0 ? (
            <div className="p-6 text-center text-slate-500">No users found</div>
          ) : (
            <div>{pageItems.map((u) => <Row key={u.id} user={u} />)}</div>
          )}
        </div>

        {/* Pagination */}
        <div className="px-4 py-3 flex items-center justify-between bg-slate-50">
          <div className="text-sm text-slate-600">
            Page {page} of {totalPages}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(1)}
              disabled={page === 1}
              className="px-3 py-1 rounded border disabled:opacity-40"
            >
              First
            </button>
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1 rounded border disabled:opacity-40"
            >
              Prev
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-3 py-1 rounded border disabled:opacity-40"
            >
              Next
            </button>
            <button
              onClick={() => setPage(totalPages)}
              disabled={page === totalPages}
              className="px-3 py-1 rounded border disabled:opacity-40"
            >
              Last
            </button>
          </div>
        </div>
      </div>

      {/* Details Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-4 md:p-8"
          >
            <motion.div
              initial={{ y: 40, scale: 0.98 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 20, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 28 }}
              className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl overflow-auto max-h-[90vh]"
            >
              <div className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-400 to-pink-400 flex items-center justify-center text-white font-bold text-xl">
                        {selected.username.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h2 className="text-xl font-semibold">
                          {selected.profile?.fullName || selected.username}
                        </h2>
                        <div className="text-sm text-slate-500">
                          {selected.email}
                        </div>
                        <div className="text-xs text-slate-400">
                          Joined: {formatDate(selected.createdAt)}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => closeDetails()}
                      className="px-3 py-1 rounded border"
                    >
                      Close
                    </button>
                    {selected.role !== "ADMIN" && (
    <button
      onClick={() => deleteUser(selected.id)}
      className="px-3 py-1 rounded bg-red-600 text-white"
    >
      Delete
    </button>
  )}
                  </div>
                </div>

                {/* Profile + Role */}
                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <h3 className="text-sm font-medium text-slate-600">
                      Profile
                    </h3>
                    <div className="border rounded-lg p-4 bg-slate-50">
                      <label className="block text-xs text-slate-500">
                        Full name
                      </label>
                      <input
                        defaultValue={selected.profile?.fullName || ""}
                        onBlur={(e) =>
                          saveProfile(selected.id, { fullName: e.target.value })
                        }
                        className="mt-2 w-full px-3 py-2 rounded-lg border bg-white"
                      />

                      <label className="block text-xs text-slate-500 mt-3">
                        Phone
                      </label>
                      <input
                        defaultValue={selected.profile?.phone || ""}
                        onBlur={(e) =>
                          saveProfile(selected.id, { phone: e.target.value })
                        }
                        className="mt-2 w-full px-3 py-2 rounded-lg border bg-white"
                      />

                      <label className="block text-xs text-slate-500 mt-3">
                        Address
                      </label>
                      <textarea
                        defaultValue={selected.profile?.address || ""}
                        onBlur={(e) =>
                          saveProfile(selected.id, { address: e.target.value })
                        }
                        className="mt-2 w-full px-3 py-2 rounded-lg border bg-white min-h-[80px]"
                      />

                      {/* Role dropdown */}
                      <label className="block text-xs text-slate-500 mt-3">
                        Role
                      </label>
                      <select
                        value={selected.role}
                        onChange={(e) =>
                          updateRole(selected.id, e.target.value as User["role"])
                        }
                        className="mt-2 w-full px-3 py-2 rounded-lg border bg-white"
                      >
                        <option value="USER">USER</option>
                        <option value="ADMIN">ADMIN</option>
                        <option value="STAFF">STAFF</option>
                      </select>

                      {isSaving && (
                        <div className="text-xs text-slate-500 mt-2">
                          Saving...
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Pets */}
                  <div className="space-y-3">
                    <h3 className="text-sm font-medium text-slate-600">Pets</h3>
                    <div className="border rounded-lg p-4 bg-white">
                      {selected.pets && selected.pets.length > 0 ? (
                        <div className="grid grid-cols-1 gap-3">
                          {selected.pets.map((p) => (
                            <div
                              key={p.id}
                              className="flex items-center gap-3 border-b pb-3"
                            >
                              <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center">
                                {p.name.charAt(0).toUpperCase()}
                              </div>
                              <div className="flex-1">
                                <div className="font-medium">{p.name}</div>
                                <div className="text-xs text-slate-500">
                                  Breed: {p.breed || "-"}
                                </div>
                              </div>
                              <Badge>{p.gender || "-"}</Badge>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-sm text-slate-500">
                          No pets registered.
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-6 flex items-center gap-3">
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(
                        JSON.stringify(selected, null, 2)
                      );
                      alert("Copied JSON to clipboard");
                    }}
                    className="px-4 py-2 rounded bg-slate-100 border"
                  >
                    Export JSON
                  </button>
                  <button
                    onClick={() => {
                      window.print();
                    }}
                    className="px-4 py-2 rounded border"
                  >
                    Print
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
