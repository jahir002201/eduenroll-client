"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";

import {
  BookOpen,
  Users,
  Eye,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  GraduationCap,
  TrendingUp,
  ArrowRight,
  Search,
  Clock3,
  CircleCheck,
  LoaderCircle,
  ExternalLink,
  Layers3,
} from "lucide-react";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import CourseForm from "./CourseForm";

import {
  createInstructorCourse,
  deleteInstructorCourse,
  getCourseCategories,
  getInstructorCourses,
  getInstructorEnrollments,
  updateCoursePublishStatus,
  updateInstructorCourse,
  completeInstructorEnrollment,
} from "@/services/instructor.service";

import { getApiError } from "@/services/auth.service";

import type { Category } from "@/types/course";
import type {
  CourseFormData,
  InstructorCourse,
  InstructorEnrollment,
} from "@/types/instructor";

export default function InstructorDashboard() {
  const [courses, setCourses] = useState<InstructorCourse[]>([]);
  const [enrollments, setEnrollments] = useState<InstructorEnrollment[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [editingCourse, setEditingCourse] = useState<InstructorCourse | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [courseData, enrollmentData, categoryData] = await Promise.all([
        getInstructorCourses(),
        getInstructorEnrollments(),
        getCourseCategories(),
      ]);

      setCourses(courseData);
      setEnrollments(enrollmentData);
      setCategories(categoryData);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const publishedCourses = courses.filter(
    (course) => course.isPublished
  ).length;

  const activeEnrollments = enrollments.filter(
    (item) => item.status === "ACTIVE"
  ).length;

  const completedEnrollments = enrollments.filter(
    (item) => item.status === "COMPLETED"
  ).length;

  const totalEnrolledCourseValue = enrollments
    .filter(
      (item) =>
        item.status === "ACTIVE" ||
        item.status === "COMPLETED"
    )
    .reduce(
      (total, item) => total + Number(item.course?.price ?? 0),
      0
    );

  const filteredCourses = useMemo(
    () =>
      courses.filter((course) =>
        course.title.toLowerCase().includes(search.trim().toLowerCase())
      ),
    [courses, search]
  );

  async function handleCourseSubmit(data: CourseFormData) {
    try {
      setSaving(true);
      setError("");
      setMessage("");

      const payload = {
        ...data,
        thumbnail: data.thumbnail.trim(),
      };

      if (editingCourse) {
        await updateInstructorCourse(editingCourse.id, payload);
        setMessage("Course updated successfully.");
      } else {
        await createInstructorCourse(payload);
        setMessage("Course created successfully.");
      }

      setEditingCourse(null);
      setShowForm(false);

      await loadDashboard();
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(course: InstructorCourse) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${course.title}"?`
    );

    if (!confirmed) return;

    try {
      setActionLoading(course.id);
      setError("");
      setMessage("");

      await deleteInstructorCourse(course.id);

      setMessage("Course deleted successfully.");
      await loadDashboard();
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setActionLoading("");
    }
  }

  async function handlePublish(course: InstructorCourse) {
    try {
      setActionLoading(course.id);
      setError("");
      setMessage("");

      await updateCoursePublishStatus(course.id, !course.isPublished);

      setMessage(
        course.isPublished
          ? "Course unpublished successfully."
          : "Course published successfully."
      );

      await loadDashboard();
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setActionLoading("");
    }
  }

  async function handleCompleteEnrollment(
    enrollment: InstructorEnrollment
  ) {
    const confirmed = window.confirm(
      `Mark ${enrollment.student?.name ?? "this student"}'s enrollment as completed?`
    );

    if (!confirmed) return;

    try {
      setActionLoading(enrollment.id);
      setError("");
      setMessage("");

      await completeInstructorEnrollment(enrollment.id);

      setMessage("Enrollment completed successfully.");
      await loadDashboard();
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setActionLoading("");
    }
  }

  function startEdit(course: InstructorCourse) {
    setEditingCourse(course);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startCreate() {
    setEditingCourse(null);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const stats = [
    {
      title: "Total Courses",
      value: courses.length,
      description: "Courses in your library",
      icon: <BookOpen size={22} />,
      color: "bg-blue-50 text-blue-700",
    },
    {
      title: "Published Courses",
      value: publishedCourses,
      description: "Visible to students",
      icon: <Eye size={22} />,
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      title: "Total Enrollments",
      value: enrollments.length,
      description: "Students enrolled",
      icon: <Users size={22} />,
      color: "bg-violet-50 text-violet-700",
    },
    {
      title: "Active Students",
      value: activeEnrollments,
      description: "Currently learning",
      icon: <GraduationCap size={22} />,
      color: "bg-amber-50 text-amber-700",
    },
  ];

  return (
    <ProtectedRoute allowedRoles={["INSTRUCTOR"]}>
      <>
        <Navbar />

        <main className="min-h-screen flex-1 bg-slate-50">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">

            {/* Hero */}
            <section className="relative mb-9 overflow-hidden rounded-3xl bg-slate-950 px-6 py-9 text-white shadow-xl shadow-slate-900/10 sm:px-10 sm:py-11">
              <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full bg-blue-600/30 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-40 right-1/3 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl" />

              <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-xs font-bold text-blue-200">
                    <GraduationCap size={15} />
                    INSTRUCTOR WORKSPACE
                  </div>

                  <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">
                    Teach. Inspire.
                    <br />
                    <span className="text-blue-300">Make an impact.</span>
                  </h1>

                  <p className="mt-3 max-w-lg text-sm leading-7 text-slate-300">
                    Create engaging courses, manage your students, and
                    help learners achieve their goals.
                  </p>
                </div>

                <button
                  onClick={startCreate}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-500"
                >
                  <Plus size={19} />
                  Create New Course
                </button>
              </div>
            </section>

            {/* Alerts */}
            {error && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                <span className="font-bold">Error:</span>
                <p>{error}</p>
              </div>
            )}

            {message && (
              <div
                role="status"
                className="mb-5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-700"
              >
                <CircleCheck size={18} />
                {message}
              </div>
            )}

            {/* Form */}
            {showForm && (
              <div className="mb-9">
                <CourseForm
                  categories={categories}
                  editingCourse={editingCourse}
                  saving={saving}
                  onSubmit={handleCourseSubmit}
                  onCancel={() => {
                    setShowForm(false);
                    setEditingCourse(null);
                  }}
                />
              </div>
            )}

            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-white"
                  />
                ))}
              </div>
            ) : (
              <>
                {/* Statistics */}
                <section className="mb-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {stats.map((stat) => (
                    <StatCard
                      key={stat.title}
                      title={stat.title}
                      value={stat.value}
                      description={stat.description}
                      icon={stat.icon}
                      color={stat.color}
                    />
                  ))}
                </section>

                {/* Summary */}
                <section className="mb-9 grid gap-5 md:grid-cols-2">
                  <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                      <TrendingUp size={23} />
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Completed Enrollments
                      </p>
                      <p className="mt-1 text-2xl font-extrabold text-slate-900">
                        {completedEnrollments}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                      <Layers3 size={23} />
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Enrolled Course Value
                      </p>
                      <p className="mt-1 text-2xl font-extrabold text-slate-900">
                        ৳{totalEnrolledCourseValue.toLocaleString("en-BD")}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Based on active and completed enrollment prices; not verified revenue.
                      </p>
                    </div>
                  </div>
                </section>

                {/* Course management */}
                <section className="mb-9 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5 sm:p-7">
                    <div>
                      <div className="flex items-center gap-2">
                        <BookOpen size={21} className="text-blue-700" />
                        <h2 className="text-xl font-extrabold text-slate-900">
                          My Courses
                        </h2>
                      </div>

                      <p className="mt-1 text-sm text-slate-500">
                        Manage your course content and publishing status.
                      </p>
                    </div>

                    <button
                      onClick={loadDashboard}
                      disabled={loading}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                    >
                      <RefreshCw size={16} />
                      Refresh
                    </button>
                  </div>

                  <div className="border-b border-slate-100 p-5 sm:px-7">
                    <div className="relative max-w-md">
                      <Search
                        size={18}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <input
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search by course title..."
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                      />
                    </div>
                  </div>

                  {filteredCourses.length === 0 ? (
                    <EmptyState
                      icon={<BookOpen size={30} />}
                      title="No courses found"
                      description={
                        search
                          ? "Try another search term."
                          : "Create your first course to start teaching on EduEnroll."
                      }
                    />
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[780px] text-left text-sm">
                        <thead>
                          <tr className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                            <th className="px-5 py-4 font-bold">Course</th>
                            <th className="px-5 py-4 font-bold">Price</th>
                            <th className="px-5 py-4 font-bold">Level</th>
                            <th className="px-5 py-4 font-bold">Status</th>
                            <th className="px-5 py-4 font-bold">Actions</th>
                          </tr>
                        </thead>

                        <tbody>
                          {filteredCourses.map((course) => (
                            <tr
                              key={course.id}
                              className="border-b border-slate-100 last:border-0 transition hover:bg-slate-50/70"
                            >
                              <td className="px-5 py-4">
                                <p className="font-bold text-slate-900">
                                  {course.title}
                                </p>
                                <p className="mt-1 text-xs text-slate-400">
                                  {course.category?.name || "Uncategorized"}
                                </p>
                              </td>

                              <td className="px-5 py-4 font-bold text-slate-800">
                                ৳{Number(course.price).toLocaleString("en-BD")}
                              </td>

                              <td className="px-5 py-4 text-slate-500">
                                {course.level}
                              </td>

                              <td className="px-5 py-4">
                                <StatusBadge
                                  status={course.isPublished ? "PUBLISHED" : "DRAFT"}
                                />
                              </td>

                              <td className="px-5 py-4">
                                <div className="flex items-center gap-2">
                                  <ActionButton
                                    label="Edit course"
                                    onClick={() => startEdit(course)}
                                    disabled={actionLoading === course.id}
                                  >
                                    <Pencil size={15} />
                                  </ActionButton>

                                  <button
                                    onClick={() => handlePublish(course)}
                                    disabled={actionLoading === course.id}
                                    className={`rounded-lg px-3 py-2 text-xs font-bold transition disabled:opacity-50 ${
                                      course.isPublished
                                        ? "bg-amber-50 text-amber-700 hover:bg-amber-100"
                                        : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                    }`}
                                  >
                                    {actionLoading === course.id
                                      ? "Please wait..."
                                      : course.isPublished
                                        ? "Unpublish"
                                        : "Publish"}
                                  </button>

                                  <ActionButton
                                    label="Delete course"
                                    danger
                                    onClick={() => handleDelete(course)}
                                    disabled={actionLoading === course.id}
                                  >
                                    <Trash2 size={15} />
                                  </ActionButton>

                                  <Link
                                    href={`/courses/${course.slug}`}
                                    title="View course"
                                    className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                                  >
                                    <ExternalLink size={15} />
                                  </Link>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>

                {/* Students */}
                <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                  <div className="border-b border-slate-100 p-5 sm:p-7">
                    <div className="flex items-center gap-2">
                      <Users size={21} className="text-blue-700" />
                      <h2 className="text-xl font-extrabold text-slate-900">
                        Enrolled Students
                      </h2>
                    </div>

                    <p className="mt-1 text-sm text-slate-500">
                      Monitor student enrollment and learning completion.
                    </p>
                  </div>

                  {enrollments.length === 0 ? (
                    <EmptyState
                      icon={<Users size={30} />}
                      title="No students yet"
                      description="Student enrollments will appear here when learners join your courses."
                    />
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[720px] text-left text-sm">
                        <thead>
                          <tr className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                            <th className="px-5 py-4 font-bold">Student</th>
                            <th className="px-5 py-4 font-bold">Course</th>
                            <th className="px-5 py-4 font-bold">Status</th>
                            <th className="px-5 py-4 font-bold">Enrollment Date</th>
                            <th className="px-5 py-4 font-bold">Action</th>
                          </tr>
                        </thead>

                        <tbody>
                          {enrollments.map((enrollment) => (
                            <tr
                              key={enrollment.id}
                              className="border-b border-slate-100 last:border-0 transition hover:bg-slate-50/70"
                            >
                              <td className="px-5 py-4">
                                <div className="flex items-center gap-3">
                                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 font-bold text-blue-700">
                                    {enrollment.student?.name?.charAt(0)?.toUpperCase() || "S"}
                                  </div>

                                  <div>
                                    <p className="font-bold text-slate-900">
                                      {enrollment.student?.name ?? "Student"}
                                    </p>
                                    <p className="text-xs text-slate-400">
                                      {enrollment.student?.email}
                                    </p>
                                  </div>
                                </div>
                              </td>

                              <td className="px-5 py-4 font-medium text-slate-700">
                                {enrollment.course?.title}
                              </td>

                              <td className="px-5 py-4">
                                <StatusBadge status={enrollment.status} />
                              </td>

                              <td className="px-5 py-4 text-slate-500">
                                {enrollment.enrolled_at
                                  ? new Date(enrollment.enrolled_at).toLocaleDateString("en-BD")
                                  : "—"}
                              </td>

                              <td className="px-5 py-4">
                                {enrollment.status === "ACTIVE" ? (
                                  <button
                                    onClick={() =>
                                      handleCompleteEnrollment(enrollment)
                                    }
                                    disabled={actionLoading === enrollment.id}
                                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                                  >
                                    {actionLoading === enrollment.id ? (
                                      <LoaderCircle size={14} className="animate-spin" />
                                    ) : (
                                      <CircleCheck size={14} />
                                    )}
                                    Mark Completed
                                  </button>
                                ) : enrollment.status === "COMPLETED" ? (
                                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                                    <CircleCheck size={15} />
                                    Completed
                                  </span>
                                ) : (
                                  <span className="text-xs text-slate-400">
                                    No action available
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              </>
            )}
          </div>
        </main>

        <Footer />
      </>
    </ProtectedRoute>
  );
}

function StatCard({
  title,
  value,
  description,
  icon,
  color,
}: {
  title: string;
  value: string | number;
  description: string;
  icon: ReactNode;
  color: string;
}) {
  return (
    <article className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-100 hover:shadow-lg">
      <div className="flex items-center justify-between">
        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${color}`}>
          {icon}
        </div>

        <ArrowRight
          size={17}
          className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-blue-600"
        />
      </div>

      <p className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900">
        {value}
      </p>

      <h3 className="mt-1 text-sm font-bold text-slate-700">{title}</h3>

      <p className="mt-1 text-xs text-slate-400">{description}</p>
    </article>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    ACTIVE: "bg-emerald-50 text-emerald-700 ring-emerald-600/10",
    COMPLETED: "bg-blue-50 text-blue-700 ring-blue-600/10",
    PENDING: "bg-amber-50 text-amber-700 ring-amber-600/10",
    PUBLISHED: "bg-emerald-50 text-emerald-700 ring-emerald-600/10",
    DRAFT: "bg-slate-100 text-slate-600 ring-slate-500/10",
    FAILED: "bg-red-50 text-red-700 ring-red-600/10",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ring-1 ring-inset ${
        styles[status] ?? "bg-slate-100 text-slate-600 ring-slate-500/10"
      }`}
    >
      {status}
    </span>
  );
}

function ActionButton({
  children,
  label,
  onClick,
  danger = false,
  disabled = false,
}: {
  children: ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={`rounded-lg border p-2 transition disabled:cursor-not-allowed disabled:opacity-40 ${
        danger
          ? "border-red-100 text-red-600 hover:bg-red-50"
          : "border-slate-200 text-blue-700 hover:bg-blue-50"
      }`}
    >
      {children}
    </button>
  );
}

function EmptyState({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="px-5 py-14 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
        {icon}
      </div>

      <h3 className="mt-4 font-extrabold text-slate-900">{title}</h3>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
        {description}
      </p>
    </div>
  );
}
