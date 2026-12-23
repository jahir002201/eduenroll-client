"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users,
  BookOpen,
  GraduationCap,
  CreditCard,
  RefreshCw,
  Search,
  ShieldCheck,
  Ban,
  CheckCircle,
  LayoutDashboard,
} from "lucide-react";

import Navbar from "@/components/layout/Navbar";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import CategoryManager from "@/components/admin/CategoryManager";

import {
  changeUserRole,
  getAdminCourses,
  getAdminDashboardStats,
  getAdminEnrollments,
  getAdminPayments,
  getAdminUsers,
  toggleUserBlock,
} from "@/services/admin.service";

import { getApiError } from "@/services/auth.service";

import type {
  AdminCourse,
  AdminEnrollment,
  AdminPayment,
  AdminStats,
  AdminUser,
} from "@/types/admin";
import type { UserRole } from "@/types/auth";

type Tab = "overview" | "users" | "categories" | "courses" | "enrollments" | "payments";

const tabs: { id: Tab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "users", label: "Users" },
  { id: "categories", label: "Categories" },
  { id: "courses", label: "Courses" },
  { id: "enrollments", label: "Enrollments" },
  { id: "payments", label: "Payments" },
];

const emptyStats: AdminStats = {
  totalUsers: 0,
  totalStudents: 0,
  totalInstructors: 0,
  totalCourses: 0,
  publishedCourses: 0,
  totalEnrollments: 0,
  activeEnrollments: 0,
  totalPayments: 0,
  successfulPayments: 0,
  totalRevenue: 0,
};

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<Tab>("overview");

  const [stats, setStats] = useState<AdminStats>(emptyStats);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [courses, setCourses] = useState<AdminCourse[]>([]);
  const [enrollments, setEnrollments] = useState<AdminEnrollment[]>([]);
  const [payments, setPayments] = useState<AdminPayment[]>([]);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadOverview = useCallback(async () => {
    const result = await getAdminDashboardStats();
    setStats({ ...emptyStats, ...result });
  }, []);

  const loadUsers = useCallback(async () => {
    const result = await getAdminUsers({
      page,
      limit: 10,
      search: search.trim() || undefined,
      role: roleFilter || undefined,
    });

    setUsers(result.users);
    setTotalPages(result.pagination?.totalPages ?? 1);
  }, [page, search, roleFilter]);

  const loadOtherData = useCallback(async () => {
    const [courseData, enrollmentData, paymentData] = await Promise.all([
      getAdminCourses(),
      getAdminEnrollments(),
      getAdminPayments(),
    ]);

    setCourses(courseData);
    setEnrollments(enrollmentData);
    setPayments(paymentData);
  }, []);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      await Promise.all([
        loadOverview(),
        loadUsers(),
        loadOtherData(),
      ]);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, [loadOverview, loadUsers, loadOtherData]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const filteredUsers = useMemo(() => users, [users]);

  async function handleRoleChange(user: AdminUser, role: UserRole) {
    if (user.role === role) return;

    const confirmed = window.confirm(
      `Change ${user.name}'s role to ${role}?`,
    );

    if (!confirmed) return;

    try {
      setActionLoading(user.id);
      setError("");
      setMessage("");

      await changeUserRole(user.id, role);

      setMessage("User role updated successfully.");
      await Promise.all([loadUsers(), loadOverview()]);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setActionLoading("");
    }
  }

  async function handleBlockToggle(user: AdminUser) {
    const action = user.isBlocked ? "unblock" : "block";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${user.name}?`,
    );

    if (!confirmed) return;

    try {
      setActionLoading(user.id);
      setError("");
      setMessage("");

      await toggleUserBlock(user.id, !user.isBlocked);

      setMessage(
        user.isBlocked
          ? "User unblocked successfully."
          : "User blocked successfully.",
      );

      await Promise.all([loadUsers(), loadOverview()]);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setActionLoading("");
    }
  }

  function handleSearch(value: string) {
    setSearch(value);
    setPage(1);
  }

  function handleRoleFilter(value: string) {
    setRoleFilter(value);
    setPage(1);
  }

  const money = (value: number | string) =>
    `৳${Number(value ?? 0).toLocaleString("en-BD")}`;

  return (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <>
        <Navbar />

        <main className="min-h-screen bg-gray-50 px-4 py-8">
          <div className="mx-auto max-w-7xl">
            <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold uppercase tracking-wider text-blue-700">
                  Administration
                </p>
                <h1 className="mt-2 text-3xl font-extrabold text-gray-900">
                  Admin Dashboard
                </h1>
                <p className="mt-2 text-gray-500">
                  Manage users, courses, enrollments and payments.
                </p>
              </div>

              <button
                onClick={loadDashboard}
                disabled={loading}
                className="flex items-center gap-2 rounded-xl border bg-white px-4 py-3 font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-50"
              >
                <RefreshCw size={17} /> Refresh
              </button>
            </header>

            {error && (
              <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            {message && (
              <div className="mb-5 rounded-xl bg-green-50 p-4 text-sm text-green-700">
                {message}
              </div>
            )}

            <nav className="mb-8 flex gap-2 overflow-x-auto rounded-xl border bg-white p-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`whitespace-nowrap rounded-lg px-4 py-3 text-sm font-semibold transition ${
                    activeTab === tab.id
                      ? "bg-blue-700 text-white"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>

            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 8 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-32 animate-pulse rounded-2xl bg-gray-200"
                  />
                ))}
              </div>
            ) : (
              <>
                {activeTab === "overview" && (
                  <section>
                    <div className="mb-6 flex items-center gap-2">
                      <LayoutDashboard className="text-blue-700" />
                      <h2 className="text-xl font-bold">Platform Overview</h2>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                      <StatCard
                        title="Total Users"
                        value={stats.totalUsers}
                        icon={<Users />}
                      />
                      <StatCard
                        title="Students"
                        value={stats.totalStudents}
                        icon={<GraduationCap />}
                      />
                      <StatCard
                        title="Instructors"
                        value={stats.totalInstructors}
                        icon={<ShieldCheck />}
                      />
                      <StatCard
                        title="Total Courses"
                        value={stats.totalCourses}
                        icon={<BookOpen />}
                      />
                      <StatCard
                        title="Published Courses"
                        value={stats.publishedCourses}
                        icon={<BookOpen />}
                      />
                      <StatCard
                        title="Total Enrollments"
                        value={stats.totalEnrollments}
                        icon={<Users />}
                      />
                      <StatCard
                        title="Active Enrollments"
                        value={stats.activeEnrollments}
                        icon={<CheckCircle />}
                      />
                      <StatCard
                        title="Total Payments"
                        value={stats.totalPayments}
                        icon={<CreditCard />}
                      />
                      <StatCard
                        title="Successful Payments"
                        value={stats.successfulPayments}
                        icon={<CheckCircle />}
                      />
                      <StatCard
                        title="Total Revenue"
                        value={money(stats.totalRevenue)}
                        icon={<CreditCard />}
                      />
                    </div>

                    <div className="mt-8 grid gap-5 lg:grid-cols-2">
                      <div className="rounded-2xl border bg-white p-6">
                        <h3 className="mb-4 font-bold text-gray-900">
                          User Distribution
                        </h3>
                        <Distribution
                          label="Students"
                          value={stats.totalStudents}
                          total={stats.totalUsers}
                        />
                        <Distribution
                          label="Instructors"
                          value={stats.totalInstructors}
                          total={stats.totalUsers}
                        />
                      </div>

                      <div className="rounded-2xl border bg-white p-6">
                        <h3 className="mb-4 font-bold text-gray-900">
                          Recent Platform Summary
                        </h3>
                        <SummaryRow label="All users" value={stats.totalUsers} />
                        <SummaryRow label="All courses" value={stats.totalCourses} />
                        <SummaryRow label="All enrollments" value={stats.totalEnrollments} />
                        <SummaryRow label="Successful payments" value={stats.successfulPayments} />
                        <SummaryRow label="Revenue" value={money(stats.totalRevenue)} />
                      </div>
                    </div>
                  </section>
                )}

                {activeTab === "users" && (
                  <section className="rounded-2xl border bg-white p-6">
                    <div className="mb-6">
                      <h2 className="text-xl font-bold">User Management</h2>
                      <p className="mt-1 text-sm text-gray-500">
                        Search users, manage roles and account access.
                      </p>
                    </div>

                    <div className="mb-5 grid gap-3 sm:grid-cols-2">
                      <div className="relative">
                        <Search
                          size={18}
                          className="absolute left-3 top-3.5 text-gray-400"
                        />
                        <input
                          value={search}
                          onChange={(e) => handleSearch(e.target.value)}
                          placeholder="Search name or email..."
                          className="w-full rounded-lg border py-3 pl-10 pr-3 outline-none focus:border-blue-600"
                        />
                      </div>

                      <select
                        value={roleFilter}
                        onChange={(e) => handleRoleFilter(e.target.value)}
                        className="rounded-lg border bg-white p-3 outline-none focus:border-blue-600"
                      >
                        <option value="">All Roles</option>
                        <option value="STUDENT">Students</option>
                        <option value="INSTRUCTOR">Instructors</option>
                        <option value="ADMIN">Admins</option>
                      </select>
                    </div>

                    {filteredUsers.length === 0 ? (
                      <EmptyState text="No users found." />
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[850px] text-left text-sm">
                          <thead>
                            <tr className="border-b bg-gray-50 text-gray-500">
                              <th className="p-3">User</th>
                              <th className="p-3">Role</th>
                              <th className="p-3">Status</th>
                              <th className="p-3">Change Role</th>
                              <th className="p-3">Account Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredUsers.map((user) => (
                              <tr key={user.id} className="border-b">
                                <td className="p-3">
                                  <p className="font-semibold text-gray-900">
                                    {user.name}
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    {user.email}
                                  </p>
                                </td>
                                <td className="p-3">{user.role}</td>
                                <td className="p-3">
                                  <StatusBadge
                                    value={user.isBlocked ? "BLOCKED" : "ACTIVE"}
                                  />
                                </td>
                                <td className="p-3">
                                  <select
                                    value={user.role}
                                    disabled={actionLoading === user.id}
                                    onChange={(e) =>
                                      handleRoleChange(
                                        user,
                                        e.target.value as UserRole,
                                      )
                                    }
                                    className="rounded-lg border bg-white p-2"
                                  >
                                    <option value="STUDENT">Student</option>
                                    <option value="INSTRUCTOR">Instructor</option>
                                    <option value="ADMIN">Admin</option>
                                  </select>
                                </td>
                                <td className="p-3">
                                  <button
                                    disabled={actionLoading === user.id}
                                    onClick={() => handleBlockToggle(user)}
                                    className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold disabled:opacity-50 ${
                                      user.isBlocked
                                        ? "bg-green-50 text-green-700"
                                        : "bg-red-50 text-red-700"
                                    }`}
                                  >
                                    {user.isBlocked ? (
                                      <><CheckCircle size={15} /> Unblock</>
                                    ) : (
                                      <><Ban size={15} /> Block</>
                                    )}
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    <Pagination
                      page={page}
                      totalPages={totalPages}
                      onChange={setPage}
                    />
                  </section>
                )}

                {activeTab === "categories" && <CategoryManager />}

                {activeTab === "courses" && (
                  <section className="rounded-2xl border bg-white p-6">
                    <h2 className="mb-6 text-xl font-bold">All Courses</h2>
                    {courses.length === 0 ? (
                      <EmptyState text="No courses available." />
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[700px] text-left text-sm">
                          <thead>
                            <tr className="border-b bg-gray-50 text-gray-500">
                              <th className="p-3">Course</th>
                              <th className="p-3">Instructor</th>
                              <th className="p-3">Category</th>
                              <th className="p-3">Price</th>
                              <th className="p-3">Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {courses.map((course) => (
                              <tr key={course.id} className="border-b">
                                <td className="p-3 font-semibold">
                                  {course.title}
                                </td>
                                <td className="p-3">
                                  {course.instructor?.name ?? "—"}
                                </td>
                                <td className="p-3">
                                  {course.category?.name ?? "—"}
                                </td>
                                <td className="p-3">
                                  {money(course.price)}
                                </td>
                                <td className="p-3">
                                  <StatusBadge
                                    value={course.isPublished ? "PUBLISHED" : "DRAFT"}
                                  />
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>
                )}

                {activeTab === "enrollments" && (
                  <section className="rounded-2xl border bg-white p-6">
                    <h2 className="mb-6 text-xl font-bold">All Enrollments</h2>
                    {enrollments.length === 0 ? (
                      <EmptyState text="No enrollments found." />
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[700px] text-left text-sm">
                          <thead>
                            <tr className="border-b bg-gray-50 text-gray-500">
                              <th className="p-3">Student</th>
                              <th className="p-3">Course</th>
                              <th className="p-3">Status</th>
                              <th className="p-3">Enrolled</th>
                            </tr>
                          </thead>
                          <tbody>
                            {enrollments.map((item) => (
                              <tr key={item.id} className="border-b">
                                <td className="p-3">
                                  <p className="font-semibold">
                                    {item.student?.name ?? "—"}
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    {item.student?.email}
                                  </p>
                                </td>
                                <td className="p-3">
                                  {item.course?.title ?? "—"}
                                </td>
                                <td className="p-3">
                                  <StatusBadge value={item.status} />
                                </td>
                                <td className="p-3 text-gray-500">
                                  {item.enrolled_at?.slice(0, 10) ?? "—"}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>
                )}

                {activeTab === "payments" && (
                  <section className="rounded-2xl border bg-white p-6">
                    <h2 className="mb-6 text-xl font-bold">All Payments</h2>
                    {payments.length === 0 ? (
                      <EmptyState text="No payment records found." />
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[800px] text-left text-sm">
                          <thead>
                            <tr className="border-b bg-gray-50 text-gray-500">
                              <th className="p-3">Transaction</th>
                              <th className="p-3">User</th>
                              <th className="p-3">Course</th>
                              <th className="p-3">Amount</th>
                              <th className="p-3">Gateway</th>
                              <th className="p-3">Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {payments.map((payment) => (
                              <tr key={payment.id} className="border-b">
                                <td className="p-3 font-mono text-xs">
                                  {payment.transactionId}
                                </td>
                                <td className="p-3">
                                  <p className="font-semibold">
                                    {payment.user?.name ?? "—"}
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    {payment.user?.email}
                                  </p>
                                </td>
                                <td className="p-3">
                                  {payment.enrollment?.course?.title ?? "—"}
                                </td>
                                <td className="p-3 font-semibold">
                                  {money(payment.amount)}
                                </td>
                                <td className="p-3">{payment.gateway}</td>
                                <td className="p-3">
                                  <StatusBadge value={payment.status} />
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>
                )}
              </>
            )}
          </div>
        </main>
      </>
    </ProtectedRoute>
  );
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: string | number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <span className="text-blue-700">{icon}</span>
      </div>
      <p className="text-3xl font-extrabold text-gray-900">{value}</p>
    </div>
  );
}

function StatusBadge({ value }: { value: string }) {
  const normalized = value.toUpperCase();

  const color =
    ["ACTIVE", "SUCCESS", "COMPLETED", "PUBLISHED"].includes(normalized)
      ? "bg-green-100 text-green-700"
      : ["FAILED", "BLOCKED", "CANCELLED"].includes(normalized)
        ? "bg-red-100 text-red-700"
        : "bg-yellow-100 text-yellow-700";

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-bold ${color}`}>
      {normalized}
    </span>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-xl bg-gray-50 py-12 text-center text-sm text-gray-500">
      {text}
    </div>
  );
}

function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;

  return (
    <div className="mt-6 flex items-center justify-end gap-3">
      <button
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
      >
        Previous
      </button>
      <span className="text-sm text-gray-600">
        Page {page} of {totalPages}
      </span>
      <button
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
      >
        Next
      </button>
    </div>
  );
}

function Distribution({
  label,
  value,
  total,
}: {
  label: string;
  value: number;
  total: number;
}) {
  const percentage =
    total > 0 ? Math.min(100, (value / total) * 100) : 0;

  return (
    <div className="mb-5">
      <div className="mb-2 flex justify-between text-sm">
        <span className="font-medium text-gray-700">{label}</span>
        <span className="text-gray-500">{value}</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-gray-100">
        <div
          className="h-full rounded-full bg-blue-600"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

function SummaryRow({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="flex justify-between border-b py-3 text-sm last:border-0">
      <span className="text-gray-500">{label}</span>
      <span className="font-bold text-gray-900">{value}</span>
    </div>
  );
}
