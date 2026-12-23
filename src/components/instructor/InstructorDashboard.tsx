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
} from "lucide-react";

import Navbar from "@/components/layout/Navbar";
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

  const publishedCourses = courses.filter((course) => course.isPublished).length;
  const activeEnrollments = enrollments.filter(
    (item) => item.status === "ACTIVE",
  ).length;

  const totalEnrolledCourseValue = enrollments
  .filter(
    (item) =>
      item.status === "ACTIVE" ||
      item.status === "COMPLETED",
  )
  .reduce(
    (total, item) => total + Number(item.course?.price ?? 0),
    0,
  );

  const filteredCourses = useMemo(
    () =>
      courses.filter((course) =>
        course.title.toLowerCase().includes(search.toLowerCase()),
      ),
    [courses, search],
  );

  async function handleCourseSubmit(data: CourseFormData) {
    const payload = {
      ...data,
      thumbnail: data.thumbnail.trim(),
    };
    
    try {
      setSaving(true);
      setError("");
      setMessage("");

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
      `Are you sure you want to delete "${course.title}"?`,
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await deleteInstructorCourse(course.id);
      setMessage("Course deleted successfully.");
      await loadDashboard();
    } catch (err) {
      setError(getApiError(err));
    }
  }

  async function handlePublish(course: InstructorCourse) {
    try {
      setError("");
      setMessage("");

      await updateCoursePublishStatus(course.id, !course.isPublished);
      setMessage(
        course.isPublished
          ? "Course unpublished successfully."
          : "Course published successfully.",
      );

      await loadDashboard();
    } catch (err) {
      setError(getApiError(err));
    }
  }

  async function handleCompleteEnrollment(enrollment: InstructorEnrollment) {
    const confirmed = window.confirm(
      `Mark ${enrollment.student?.name ?? "this student"}'s enrollment as completed?`,
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await completeInstructorEnrollment(enrollment.id);

      setMessage("Enrollment completed successfully.");
      await loadDashboard();
    } catch (err) {
      setError(getApiError(err));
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

  return (
    <ProtectedRoute allowedRoles={["INSTRUCTOR"]}>
      <>
        <Navbar />

        <main className="min-h-screen bg-gray-50 px-4 py-10">
          <div className="mx-auto max-w-7xl">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wider text-blue-700">
                  Instructor Portal
                </p>
                <h1 className="mt-2 text-3xl font-extrabold text-gray-900">
                  Instructor Dashboard
                </h1>
                <p className="mt-2 text-gray-500">
                  Manage your courses and monitor student enrollments.
                </p>
              </div>

              <button
                onClick={startCreate}
                className="flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800"
              >
                <Plus size={18} /> Create Course
              </button>
            </div>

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

            {showForm && (
              <div className="mb-8">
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
                    className="h-32 animate-pulse rounded-2xl bg-gray-200"
                  />
                ))}
              </div>
            ) : (
              <>
                <div className="mb-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  <StatCard title="Total Courses" value={courses.length} icon={<BookOpen />} />
                  <StatCard title="Published Courses" value={publishedCourses} icon={<Eye />} />
                  <StatCard title="Total Students" value={enrollments.length} icon={<Users />} />
                  <StatCard title="Active Enrollments" value={activeEnrollments} icon={<Users />} />
                </div>

                <section className="mb-10 rounded-2xl border bg-white p-6">
                  <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">
                        My Courses
                      </h2>
                      <p className="mt-1 text-sm text-gray-500">
                        {courses.length} courses · Enrolled course value: ৳
                        {totalEnrolledCourseValue.toLocaleString("en-BD")}
                      </p>
                    </div>

                    <button
                      onClick={loadDashboard}
                      className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold hover:bg-gray-50"
                    >
                      <RefreshCw size={16} /> Refresh
                    </button>
                  </div>

                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search your courses..."
                    className="mb-5 w-full rounded-lg border p-3 outline-none focus:border-blue-600 sm:max-w-sm"
                  />

                  {filteredCourses.length === 0 ? (
                    <div className="rounded-xl bg-gray-50 py-12 text-center">
                      <BookOpen className="mx-auto mb-3 text-gray-400" size={38} />
                      <p className="font-semibold text-gray-800">
                        No courses found
                      </p>
                      <p className="mt-2 text-sm text-gray-500">
                        Create your first course to get started.
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[750px] text-left text-sm">
                        <thead>
                          <tr className="border-b bg-gray-50 text-gray-500">
                            <th className="p-3">Course</th>
                            <th className="p-3">Price</th>
                            <th className="p-3">Level</th>
                            <th className="p-3">Status</th>
                            <th className="p-3">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredCourses.map((course) => (
                            <tr key={course.id} className="border-b">
                              <td className="p-3">
                                <p className="font-semibold text-gray-900">
                                  {course.title}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {course.category?.name}
                                </p>
                              </td>
                              <td className="p-3">
                                ৳{Number(course.price).toLocaleString("en-BD")}
                              </td>
                              <td className="p-3">{course.level}</td>
                              <td className="p-3">
                                <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                                  course.isPublished
                                    ? "bg-green-100 text-green-700"
                                    : "bg-yellow-100 text-yellow-700"
                                }`}>
                                  {course.isPublished ? "Published" : "Draft"}
                                </span>
                              </td>
                              <td className="p-3">
                                <div className="flex flex-wrap gap-2">
                                  <button
                                    onClick={() => startEdit(course)}
                                    title="Edit course"
                                    className="rounded-lg border p-2 text-blue-700 hover:bg-blue-50"
                                  >
                                    <Pencil size={16} />
                                  </button>

                                  <button
                                    onClick={() => handlePublish(course)}
                                    className="rounded-lg border px-3 py-2 text-xs font-semibold hover:bg-gray-50"
                                  >
                                    {course.isPublished ? "Unpublish" : "Publish"}
                                  </button>

                                  <button
                                    onClick={() => handleDelete(course)}
                                    title="Delete course"
                                    className="rounded-lg border p-2 text-red-600 hover:bg-red-50"
                                  >
                                    <Trash2 size={16} />
                                  </button>

                                  <Link
                                    href={`/courses/${course.slug}`}
                                    title="View course"
                                    className="rounded-lg border p-2 text-gray-700 hover:bg-gray-50"
                                  >
                                    <Eye size={16} />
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

                <section className="rounded-2xl border bg-white p-6">
                  <div className="mb-6">
                    <h2 className="text-xl font-bold text-gray-900">
                      Enrolled Students
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Students enrolled in your courses.
                    </p>
                  </div>

                  {enrollments.length === 0 ? (
                    <div className="rounded-xl bg-gray-50 py-12 text-center">
                      <Users className="mx-auto mb-3 text-gray-400" size={38} />
                      <p className="font-semibold text-gray-800">
                        No students yet
                      </p>
                      <p className="mt-2 text-sm text-gray-500">
                        Student enrollments will appear here.
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[650px] text-left text-sm">
                        <thead>
                          <tr className="border-b bg-gray-50 text-gray-500">
                            <th className="p-3">Student</th>
                            <th className="p-3">Course</th>
                            <th className="p-3">Status</th>
                            <th className="p-3">Enrolled At</th>
                            <th className="p-3">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {enrollments.map((enrollment) => (
                            <tr key={enrollment.id} className="border-b">
                              <td className="p-3">
                                <p className="font-semibold">
                                  {enrollment.student?.name ?? "Student"}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {enrollment.student?.email}
                                </p>
                              </td>
                              <td className="p-3">
                                {enrollment.course?.title}
                              </td>
                              <td className="p-3">
                                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                                  {enrollment.status}
                                </span>
                              </td>
                              <td className="p-3 text-gray-500">
                                {enrollment.enrolled_at?.slice(0, 10) ?? "—"}
                              </td>
                              <td className="p-3">
                                {enrollment.status === "ACTIVE" ? (
                                  <button
                                    onClick={() => handleCompleteEnrollment(enrollment)}
                                    className="rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white hover:bg-green-700"
                                  >
                                    Mark Completed
                                  </button>
                                ) : enrollment.status === "COMPLETED" ? (
                                  <span className="font-semibold text-green-700">
                                    Completed
                                  </span>
                                ) : (
                                  <span className="text-gray-400">—</span>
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
  icon: ReactNode;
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
