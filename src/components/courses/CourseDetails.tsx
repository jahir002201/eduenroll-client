"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

import {
  BookOpen,
  Clock3,
  Star,
  UserRound,
  CheckCircle2,
  ArrowLeft,
  ShieldCheck,
  GraduationCap,
} from "lucide-react";

import Navbar from "@/components/layout/Navbar";
import Footer from "../layout/Footer";

import { useAuth } from "@/context/AuthContext";
import { getCourseBySlug } from "@/services/course.service";
import { enrollInCourse } from "@/services/enrollment.service";
import { createReview, getCourseReviews } from "@/services/review.service";
import { getApiError } from "@/services/auth.service";

import type { Course } from "@/types/course";
import type { Review } from "@/types/review";

export default function CourseDetails() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();

  const { user, loading: authLoading } = useAuth();

  const [course, setCourse] = useState<Course | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [averageRating, setAverageRating] = useState(0);

  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [reviewing, setReviewing] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadReviews = useCallback(async (courseId: string) => {
    try {
      const result = await getCourseReviews(courseId);

      setReviews(result.reviews ?? []);
      setAverageRating(Number(result.averageRating) || 0);
    } catch {
      setReviews([]);
      setAverageRating(0);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function loadCourse() {
      try {
        setLoading(true);
        setError("");

        const result = await getCourseBySlug(params.slug);

        if (active) {
          setCourse(result);
          await loadReviews(result.id);
        }
      } catch (err) {
        if (active) setError(getApiError(err));
      } finally {
        if (active) setLoading(false);
      }
    }

    if (params.slug) loadCourse();

    return () => {
      active = false;
    };
  }, [params.slug, loadReviews]);

  async function handleEnrollment() {
    if (!user) {
      router.push(
        `/login?redirect=${encodeURIComponent(`/courses/${params.slug}`)}`
      );
      return;
    }

    if (user.role !== "STUDENT") {
      setError("Only students can enroll in courses.");
      return;
    }

    try {
      setEnrolling(true);
      setError("");
      setMessage("");

      await enrollInCourse(course!.id);

      setMessage(
        "Enrollment successful! Continue to your dashboard for payment."
      );
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setEnrolling(false);
    }
  }

  async function handleReviewSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!user) {
      router.push(
        `/login?redirect=${encodeURIComponent(`/courses/${params.slug}`)}`
      );
      return;
    }

    if (user.role !== "STUDENT") {
      setError("Only students can submit reviews.");
      return;
    }

    try {
      setReviewing(true);
      setError("");
      setMessage("");

      await createReview({
        courseId: course!.id,
        rating,
        comment: comment.trim() || undefined,
      });

      setComment("");
      setRating(5);

      setMessage("Your review was submitted successfully.");

      await loadReviews(course!.id);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setReviewing(false);
    }
  }

  const price = Number(course?.price ?? 0);

  if (loading || authLoading) {
    return (
      <>
        <Navbar />

        <main className="min-h-screen bg-slate-50 px-4 py-16">
          <div className="mx-auto max-w-7xl animate-pulse">
            <div className="h-80 rounded-3xl bg-slate-200" />
            <div className="mt-8 h-10 w-1/2 rounded-xl bg-slate-200" />
            <div className="mt-5 h-40 rounded-2xl bg-slate-200" />
          </div>
        </main>

        <Footer />
      </>
    );
  }

  if (error && !course) {
    return (
      <>
        <Navbar />

        <main className="flex min-h-[60vh] items-center justify-center px-4">
          <div className="max-w-md text-center">
            <BookOpen size={48} className="mx-auto text-slate-300" />

            <h2 className="mt-5 text-2xl font-bold text-slate-900">
              Course Not Available
            </h2>

            <p className="mt-3 text-sm text-red-500">{error}</p>

            <Link
              href="/courses"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-700"
            >
              <ArrowLeft size={16} />
              Back to Courses
            </Link>
          </div>
        </main>

        <Footer />
      </>
    );
  }

  if (!course) return null;

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#F8FAFC]">

        {/* Hero */}
        <section className="relative overflow-hidden bg-[#111936] px-4 py-14 text-white sm:py-20">

          <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-indigo-500/20 blur-[110px]" />
          <div className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-violet-500/15 blur-[110px]" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-5">

            <div className="space-y-6 lg:col-span-3">

              <Link
                href="/courses"
                className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 transition hover:text-white"
              >
                <ArrowLeft size={16} />
                Explore All Courses
              </Link>

              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full border border-indigo-300/20 bg-indigo-400/15 px-4 py-2 text-xs font-bold text-indigo-200">
                  {course.category?.name ?? "General"}
                </span>

                <span className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200">
                  {course.level}
                </span>
              </div>

              <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                {course.title}
              </h1>

              <p className="max-w-2xl text-sm leading-8 text-slate-300 sm:text-base">
                {course.description}
              </p>

              <div className="flex flex-wrap gap-x-7 gap-y-4 border-t border-white/10 pt-6 text-sm text-slate-300">

                <span className="flex items-center gap-2">
                  <UserRound size={17} className="text-indigo-300" />
                  {course.instructor?.name ?? "Instructor"}
                </span>

                <span className="flex items-center gap-2">
                  <Clock3 size={17} className="text-indigo-300" />
                  {course.duration
                    ? `${course.duration} Hours`
                    : "Self-paced"}
                </span>

                <span className="flex items-center gap-2">
                  <Star size={17} className="fill-amber-400 text-amber-400" />
                  {averageRating.toFixed(1)} / 5
                  <span className="text-slate-400">
                    ({reviews.length} reviews)
                  </span>
                </span>

              </div>
            </div>

            {/* Course Image */}
            <div className="lg:col-span-2">
              <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-white/15 bg-white/5 shadow-2xl shadow-black/20">
                {course.thumbnail ? (
                  <Image
                    src={course.thumbnail}
                    alt={course.title}
                    fill
                    unoptimized
                    priority
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <BookOpen size={72} className="text-indigo-200" />
                  </div>
                )}
              </div>
            </div>

          </div>
        </section>

        {/* Main Content */}
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-3 lg:px-8">

          <div className="space-y-8 lg:col-span-2">

            {/* About */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <GraduationCap size={23} />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    About This Course
                  </h2>
                  <p className="text-xs text-slate-500">
                    Everything you need to know
                  </p>
                </div>
              </div>

              <p className="whitespace-pre-line text-sm leading-8 text-slate-600">
                {course.description}
              </p>
            </section>

            {/* Reviews */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

              <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Student Reviews
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Feedback from our learning community
                  </p>
                </div>

                <div className="rounded-2xl bg-amber-50 px-5 py-3 text-center">
                  <p className="text-2xl font-extrabold text-slate-900">
                    {averageRating.toFixed(1)}
                  </p>
                  <div className="mt-1 flex justify-center text-amber-400">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={14}
                        className={
                          star <= Math.round(averageRating)
                            ? "fill-amber-400"
                            : ""
                        }
                      />
                    ))}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {reviews.length} Reviews
                  </p>
                </div>
              </div>

              {reviews.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-5 py-12 text-center">
                  <Star size={35} className="mx-auto text-slate-300" />

                  <p className="mt-4 font-semibold text-slate-700">
                    No Reviews Yet
                  </p>

                  <p className="mt-2 text-sm text-slate-500">
                    Be the first to share your learning experience.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {reviews.map((review) => (
                    <article key={review.id} className="py-5 first:pt-0">

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="font-bold text-slate-800">
                          {review.student?.name ?? "Student"}
                        </div>

                        <span className="text-xs text-slate-400">
                          {new Date(review.created_at).toLocaleDateString()}
                        </span>
                      </div>

                      <div className="my-2 flex text-amber-400">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={15}
                            className={
                              star <= review.rating
                                ? "fill-amber-400"
                                : "text-slate-200"
                            }
                          />
                        ))}
                      </div>

                      {review.comment && (
                        <p className="text-sm leading-7 text-slate-600">
                          {review.comment}
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* Review Form */}
            {user?.role === "STUDENT" && (
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

                <h2 className="text-xl font-bold text-slate-900">
                  Share Your Experience
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Help other students choose the right course.
                </p>

                <form onSubmit={handleReviewSubmit} className="mt-6 space-y-5">

                  <div>
                    <label className="mb-3 block text-sm font-semibold text-slate-700">
                      Your Rating
                    </label>

                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          aria-label={`Rate ${star} stars`}
                          className="transition hover:scale-110"
                        >
                          <Star
                            size={29}
                            className={
                              star <= rating
                                ? "fill-amber-400 text-amber-400"
                                : "text-slate-300"
                            }
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows={4}
                    maxLength={1000}
                    placeholder="Tell us what you liked about this course..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                  />

                  <button
                    disabled={reviewing}
                    className="rounded-xl bg-indigo-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {reviewing ? "Submitting..." : "Submit Review"}
                  </button>

                </form>
              </section>
            )}

          </div>

          {/* Enrollment Sidebar */}
          <aside className="h-fit lg:sticky lg:top-24">

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5">

              <div className="bg-[#111936] p-6 text-white">
                <p className="text-sm font-medium text-slate-300">
                  Course Investment
                </p>

                <p className="mt-2 text-4xl font-extrabold tracking-tight">
                  ৳{price.toLocaleString("en-BD")}
                </p>

                <p className="mt-2 text-xs text-slate-400">
                  One-time course enrollment fee
                </p>
              </div>

              <div className="p-6">

                <h3 className="mb-5 font-bold text-slate-900">
                  Course Information
                </h3>

                <div className="space-y-4 text-sm">

                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-slate-500">
                      <BookOpen size={16} />
                      Difficulty
                    </span>
                    <strong className="text-slate-800">{course.level}</strong>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-slate-500">
                      <Clock3 size={16} />
                      Duration
                    </span>
                    <strong className="text-slate-800">
                      {course.duration
                        ? `${course.duration} Hours`
                        : "Self-paced"}
                    </strong>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-slate-500">
                      <UserRound size={16} />
                      Instructor
                    </span>
                    <strong className="max-w-32 truncate text-slate-800">
                      {course.instructor?.name ?? "Instructor"}
                    </strong>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-slate-500">
                      <Star size={16} />
                      Rating
                    </span>
                    <strong className="text-slate-800">
                      {averageRating.toFixed(1)} / 5
                    </strong>
                  </div>

                </div>

                <div className="my-6 border-t border-slate-100" />

                {user?.role === "INSTRUCTOR" || user?.role === "ADMIN" ? (
                  <p className="rounded-xl bg-slate-100 p-4 text-center text-sm text-slate-600">
                    Enrollment is available for student accounts only.
                  </p>
                ) : (
                  <button
                    onClick={handleEnrollment}
                    disabled={enrolling}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-4 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {enrolling
                      ? "Processing..."
                      : user
                        ? "Enroll Now"
                        : "Login to Enroll"}
                  </button>
                )}

                <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-500">
                  <ShieldCheck size={15} className="text-emerald-500" />
                  Secure enrollment and payment
                </div>

                {message && (
                  <p className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-sm leading-6 text-emerald-700">
                    <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                    {message}
                  </p>
                )}

                {error && (
                  <p className="mt-4 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600">
                    {error}
                  </p>
                )}

              </div>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </>
  );
}
