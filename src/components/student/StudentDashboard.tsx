"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CreditCard,
  GraduationCap,
  Clock,
  ArrowRight,
  TrendingUp,
  CalendarDays,
  RefreshCw,
} from "lucide-react";
import type { ReactNode } from "react";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import CourseReviewManager from "@/components/student/CourseReviewManager";

import { getMyEnrollments } from "@/services/enrollment.service";
import { getMyPayments } from "@/services/payment.service";
import { getApiError } from "@/services/auth.service";

import type { Enrollment } from "@/types/enrollment";
import type { Payment } from "@/types/payment";

export default function StudentDashboard() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    try {
      setLoading(true);
      setError("");

      const [enrollmentData, paymentData] = await Promise.all([
        getMyEnrollments(),
        getMyPayments(),
      ]);

      setEnrollments(
        Array.isArray(enrollmentData.enrollments)
          ? enrollmentData.enrollments
          : []
      );

      setPayments(
        Array.isArray(paymentData.payments)
          ? paymentData.payments
          : []
      );
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        setLoading(true);
        setError("");

        const [enrollmentData, paymentData] = await Promise.all([
          getMyEnrollments(),
          getMyPayments(),
        ]);

        if (!active) return;

        setEnrollments(
          Array.isArray(enrollmentData.enrollments)
            ? enrollmentData.enrollments
            : []
        );

        setPayments(
          Array.isArray(paymentData.payments)
            ? paymentData.payments
            : []
        );
      } catch (err) {
        if (active) setError(getApiError(err));
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, []);

  const activeCourses = enrollments.filter(
    (item) => item.status === "ACTIVE"
  ).length;

  const pendingCourses = enrollments.filter(
    (item) => item.status === "PENDING"
  ).length;

  const completedCourses = enrollments.filter(
    (item) => item.status === "COMPLETED"
  ).length;

  const successfulPayments = payments.filter(
    (item) => item.status === "SUCCESS"
  );

  const totalPaid = successfulPayments.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  );

  const stats = [
    {
      title: "Total Enrollments",
      value: enrollments.length,
      icon: <BookOpen size={21} />,
      description: "Courses joined",
      color: "bg-blue-50 text-blue-700",
    },
    {
      title: "Active Courses",
      value: activeCourses,
      icon: <GraduationCap size={21} />,
      description: "Ready to learn",
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      title: "Completed",
      value: completedCourses,
      icon: <TrendingUp size={21} />,
      description: "Learning milestones",
      color: "bg-violet-50 text-violet-700",
    },
    {
      title: "Pending",
      value: pendingCourses,
      icon: <Clock size={21} />,
      description: "Awaiting payment",
      color: "bg-amber-50 text-amber-700",
    },
    {
      title: "Total Paid",
      value: `৳${totalPaid.toLocaleString("en-BD")}`,
      icon: <CreditCard size={21} />,
      description: "Successful payments",
      color: "bg-indigo-50 text-indigo-700",
    },
  ];

  return (
    <ProtectedRoute allowedRoles={["STUDENT"]}>
      <>
        <Navbar />

        <main className="min-h-screen flex-1 bg-slate-50">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">

            <section className="relative mb-9 overflow-hidden rounded-3xl bg-slate-950 px-6 py-9 text-white shadow-xl shadow-slate-900/10 sm:px-10 sm:py-12">
              <div className="pointer-events-none absolute -right-16 -top-32 h-80 w-80 rounded-full bg-blue-600/30 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-40 right-1/3 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl" />

              <div className="relative flex flex-col justify-between gap-7 sm:flex-row sm:items-center">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-xs font-bold text-blue-200">
                    <GraduationCap size={15} />
                    STUDENT LEARNING PORTAL
                  </div>

                  <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">
                    Your learning journey
                    <br />
                    <span className="text-blue-300">starts here.</span>
                  </h1>

                  <p className="mt-3 max-w-lg text-sm leading-7 text-slate-300">
                    Keep track of your courses, celebrate your progress,
                    and continue building skills for your future.
                  </p>
                </div>

                <Link
                  href="/courses"
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-500"
                >
                  Explore Courses
                  <ArrowRight size={17} />
                </Link>
              </div>
            </section>

            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-white"
                  />
                ))}
              </div>
            ) : error ? (
              <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
                  <RefreshCw size={22} />
                </div>

                <h2 className="font-bold text-slate-900">
                  Unable to load dashboard
                </h2>

                <p className="mt-2 text-sm text-slate-500">{error}</p>

                <button
                  onClick={loadDashboard}
                  className="mt-5 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-800"
                >
                  Try Again
                </button>
              </div>
            ) : (
              <>
                <section className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                  {stats.map((stat) => (
                    <StatCard
                      key={stat.title}
                      title={stat.title}
                      value={stat.value}
                      icon={stat.icon}
                      description={stat.description}
                      color={stat.color}
                    />
                  ))}
                </section>

                <section className="mb-10 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                  <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <BookOpen className="text-blue-700" size={21} />
                        <h2 className="text-xl font-extrabold text-slate-900">
                          My Enrollments
                        </h2>
                      </div>

                      <p className="mt-2 text-sm text-slate-500">
                        Manage your courses and continue learning.
                      </p>
                    </div>

                    <Link
                      href="/courses"
                      className="inline-flex items-center gap-2 text-sm font-bold text-blue-700 transition hover:text-blue-900"
                    >
                      Browse Courses
                      <ArrowRight size={16} />
                    </Link>
                  </div>

                  {enrollments.length === 0 ? (
                    <EmptyState
                      title="Your learning journey is waiting"
                      description="You haven't enrolled in any courses yet. Explore our courses and find something exciting to learn."
                    />
                  ) : (
                    <div className="space-y-5">
                      {enrollments.map((enrollment) => (
                        <article
                          key={enrollment.id}
                          className="rounded-2xl border border-slate-100 p-5 transition hover:border-blue-100 hover:shadow-md sm:p-6"
                        >
                          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-3">
                                <h3 className="text-base font-extrabold text-slate-900 sm:text-lg">
                                  {enrollment.course.title}
                                </h3>

                                <StatusBadge status={enrollment.status} />
                              </div>

                              <p className="mt-2 text-sm font-semibold text-slate-500">
                                Course Fee: ৳
                                {Number(enrollment.course.price).toLocaleString("en-BD")}
                              </p>

                              <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
                                <CalendarDays size={14} />
                                Enrollment #{enrollment.id.slice(0, 8)}
                              </div>
                            </div>

                            <div className="flex shrink-0 flex-wrap gap-3">
                              <Link
                                href={`/courses/${enrollment.course.slug}`}
                                className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                              >
                                View Course
                              </Link>

                              {enrollment.status === "PENDING" && (
                                <Link
                                  href={`/checkout/${enrollment.id}`}
                                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-800"
                                >
                                  <CreditCard size={16} />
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
                        </article>
                      ))}
                    </div>
                  )}
                </section>

                <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                  <div className="mb-6 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                      <CreditCard size={21} />
                    </div>

                    <div>
                      <h2 className="text-xl font-extrabold text-slate-900">
                        Payment History
                      </h2>
                      <p className="mt-1 text-sm text-slate-500">
                        Review your payment transactions.
                      </p>
                    </div>
                  </div>

                  {payments.length === 0 ? (
                    <EmptyState
                      title="No transactions yet"
                      description="Your payment history will appear here after you make your first payment."
                    />
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[650px] text-left text-sm">
                        <thead>
                          <tr className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                            <th className="rounded-l-lg px-4 py-4 font-bold">
                              Transaction
                            </th>
                            <th className="px-4 py-4 font-bold">Amount</th>
                            <th className="px-4 py-4 font-bold">Gateway</th>
                            <th className="px-4 py-4 font-bold">Status</th>
                            <th className="rounded-r-lg px-4 py-4 font-bold">
                              Date
                            </th>
                          </tr>
                        </thead>

                        <tbody>
                          {payments.map((payment) => (
                            <tr
                              key={payment.id}
                              className="border-b border-slate-100 last:border-0 transition hover:bg-slate-50/70"
                            >
                              <td className="px-4 py-4 font-semibold text-slate-800">
                                {payment.transactionId}
                              </td>

                              <td className="px-4 py-4 font-bold text-slate-900">
                                {payment.currency}{" "}
                                {Number(payment.amount).toLocaleString("en-BD")}
                              </td>

                              <td className="px-4 py-4 text-slate-500">
                                {payment.gateway}
                              </td>

                              <td className="px-4 py-4">
                                <StatusBadge status={payment.status} />
                              </td>

                              <td className="px-4 py-4 text-slate-500">
                                {payment.created_at
                                  ? new Date(payment.created_at).toLocaleDateString("en-BD", {
                                      day: "2-digit",
                                      month: "short",
                                      year: "numeric",
                                    })
                                  : "—"}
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
  description,
  color,
}: {
  title: string;
  value: string | number;
  icon: ReactNode;
  description: string;
  color: string;
}) {
  return (
    <article className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-100 hover:shadow-lg">
      <div className="flex items-center justify-between gap-3">
        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${color}`}>
          {icon}
        </div>

        <ArrowRight
          size={17}
          className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-blue-600"
        />
      </div>

      <p className="mt-5 text-2xl font-extrabold tracking-tight text-slate-900">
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
    SUCCESS: "bg-emerald-50 text-emerald-700 ring-emerald-600/10",
    COMPLETED: "bg-blue-50 text-blue-700 ring-blue-600/10",
    PENDING: "bg-amber-50 text-amber-700 ring-amber-600/10",
    FAILED: "bg-red-50 text-red-700 ring-red-600/10",
    CANCELLED: "bg-slate-100 text-slate-600 ring-slate-500/10",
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

function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-5 py-12 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
        <BookOpen size={27} />
      </div>

      <h3 className="mt-4 font-extrabold text-slate-900">{title}</h3>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
        {description}
      </p>
    </div>
  );
}
