"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CreditCard,
  GraduationCap,
  Clock,
} from "lucide-react";

import Navbar from "@/components/layout/Navbar";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { getMyEnrollments } from "@/services/enrollment.service";
import { getMyPayments } from "@/services/payment.service";
import { getApiError } from "@/services/auth.service";
import CourseReviewManager from "@/components/student/CourseReviewManager";
import type { ReactNode } from "react";

import type { Enrollment } from "@/types/enrollment";
import type { Payment } from "@/types/payment";
import Footer from "../layout/Footer";

export default function StudentDashboard() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        setLoading(true);
        setError("");

        const [enrollmentData, paymentData] = await Promise.all([
          getMyEnrollments(),
          getMyPayments(),
        ]);

        if (active) {
          setEnrollments(enrollmentData.enrollments);
          setPayments(paymentData.payments);
        }
      } catch (err) {
        if (active) setError(getApiError(err));
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, []);

  const activeCourses = enrollments.filter(
    (item) => item.status === "ACTIVE",
  ).length;

  const pendingCourses = enrollments.filter(
    (item) => item.status === "PENDING",
  ).length;

  const completedCourses = enrollments.filter(
    (item) => item.status === "COMPLETED",
  ).length;

  const successfulPayments = payments.filter(
    (item) => item.status === "SUCCESS",
  );


  const totalPaid = successfulPayments.reduce(
    (total, item) => total + Number(item.amount),
    0,
  );

  return (
    <ProtectedRoute allowedRoles={["STUDENT"]}>
      <>
        <Navbar />

        <main className="min-h-screen bg-gray-50 px-4 py-10">
          <div className="mx-auto max-w-7xl">
            <div className="mb-8">
              <p className="text-sm font-semibold uppercase tracking-wider text-blue-700">
                Student Portal
              </p>
              <h1 className="mt-2 text-3xl font-extrabold text-gray-900">
                My Dashboard
              </h1>
              <p className="mt-2 text-gray-500">
                Manage your learning journey and track your progress.
              </p>
            </div>

            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-32 animate-pulse rounded-2xl bg-gray-200"
                  />
                ))}
              </div>
            ) : error ? (
              <div className="rounded-xl bg-red-50 p-6 text-red-700">
                {error}
              </div>
            ) : (
              <>
                <div className="mb-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
                  <StatCard
                    title="Total Enrollments"
                    value={enrollments.length}
                    icon={<BookOpen />}
                  />
                  <StatCard
                    title="Active Courses"
                    value={activeCourses}
                    icon={<GraduationCap />}
                  />
                  <StatCard
                    title="Completed Courses"
                    value={completedCourses}
                    icon={<GraduationCap />}
                  />
                  <StatCard
                    title="Pending Courses"
                    value={pendingCourses}
                    icon={<Clock />}
                  />
                  <StatCard
                    title="Total Paid"
                    value={`৳${totalPaid.toLocaleString("en-BD")}`}
                    icon={<CreditCard />}
                  />
                </div>

                <section className="mb-10 rounded-2xl border bg-white p-6">
                  <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">
                        My Enrollments
                      </h2>
                      <p className="mt-1 text-sm text-gray-500">
                        Your enrolled courses and payment status.
                      </p>
                    </div>

                    <Link
                      href="/courses"
                      className="text-sm font-semibold text-blue-700 hover:underline"
                    >
                      Browse Courses →
                    </Link>
                  </div>

                  {enrollments.length === 0 ? (
                    <EmptyState
                      title="No enrollments yet"
                      description="Explore our courses and start learning today."
                    />
                  ) : (
                    <div className="space-y-4">
                      {enrollments.map((enrollment) => (
                        <div
                          key={enrollment.id}
                          className="rounded-xl border p-4"
                        >
                          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                              <h3 className="font-bold text-gray-900">
                                {enrollment.course.title}
                              </h3>

                              <p className="mt-1 text-sm text-gray-500">
                                ৳{Number(enrollment.course.price).toLocaleString("en-BD")}
                              </p>

                              <StatusBadge status={enrollment.status} />
                            </div>

                            <div className="flex flex-wrap gap-3">
                              <Link
                                href={`/courses/${enrollment.course.slug}`}
                                className="rounded-lg border px-4 py-2 text-sm font-semibold hover:bg-gray-50"
                              >
                                View Course
                              </Link>

                              {enrollment.status === "PENDING" && (
                                <Link
                                  href={`/checkout/${enrollment.id}`}
                                  className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
                                >
                                  Pay Now
                                </Link>
                              )}
                            </div>
                          </div>

                          {["ACTIVE", "COMPLETED"].includes(enrollment.status) && (
                            <CourseReviewManager
                              courseId={enrollment.course.id}
                              enrollmentStatus={enrollment.status}
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                <section className="rounded-2xl border bg-white p-6">
                  <h2 className="mb-6 text-xl font-bold text-gray-900">
                    Payment History
                  </h2>

                  {payments.length === 0 ? (
                    <EmptyState
                      title="No payments yet"
                      description="Your payment transactions will appear here."
                    />
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[600px] text-left text-sm">
                        <thead>
                          <tr className="border-b bg-gray-50 text-gray-500">
                            <th className="p-3">Transaction ID</th>
                            <th className="p-3">Amount</th>
                            <th className="p-3">Gateway</th>
                            <th className="p-3">Status</th>
                            <th className="p-3">Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {payments.map((payment) => (
                            <tr key={payment.id} className="border-b">
                              <td className="p-3 font-medium">
                                {payment.transactionId}
                              </td>
                              <td className="p-3">
                                {payment.currency} {Number(payment.amount).toLocaleString("en-BD")}
                              </td>
                              <td className="p-3">{payment.gateway}</td>
                              <td className="p-3">
                                <StatusBadge status={payment.status} />
                              </td>
                              <td className="p-3 text-gray-500">
                                {payment.created_at?.slice(0, 10) ?? "—"}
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

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    ACTIVE: "bg-green-100 text-green-700",
    SUCCESS: "bg-green-100 text-green-700",
    COMPLETED: "bg-blue-100 text-blue-700",
    PENDING: "bg-yellow-100 text-yellow-700",
    FAILED: "bg-red-100 text-red-700",
    CANCELLED: "bg-gray-100 text-gray-700",
  };

  return (
    <span
      className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-bold ${styles[status] ?? "bg-gray-100 text-gray-700"}`}
    >
      {status}
    </span>
  );
}

function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl bg-gray-50 px-5 py-12 text-center">
      <BookOpen className="mx-auto mb-3 text-gray-400" size={36} />
      <h3 className="font-bold text-gray-800">{title}</h3>
      <p className="mt-2 text-sm text-gray-500">{description}</p>
    </div>
  );
}
