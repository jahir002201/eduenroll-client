"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  BookOpen,
  Clock3,
  Star,
  UserRound,
  CheckCircle2,
} from "lucide-react";

import Navbar from "@/components/layout/Navbar";
import { useAuth } from "@/context/AuthContext";
import { getCourseBySlug } from "@/services/course.service";
import { enrollInCourse } from "@/services/enrollment.service";
import { createReview, getCourseReviews } from "@/services/review.service";

import type { Course } from "@/types/course";
import type { Review } from "@/types/review";
import { getApiError } from "@/services/auth.service";
import Footer from "../layout/Footer";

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
      setReviews(result.reviews);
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
      router.push(`/login?redirect=${encodeURIComponent(`/courses/${params.slug}`)}`);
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

      setMessage("Enrollment successful! Continue to your dashboard for payment.");
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setEnrolling(false);
    }
  }

  async function handleReviewSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(`/courses/${params.slug}`)}`);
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

  if (loading || authLoading) {
    return (
      <>
        <Navbar />
        <div className="mx-auto max-w-7xl animate-pulse px-4 py-16">
          <div className="h-80 rounded-2xl bg-gray-200" />
          <div className="mt-6 h-10 w-1/2 rounded bg-gray-200" />
          <div className="mt-4 h-24 rounded bg-gray-200" />
        </div>
        <Footer />
      </>
    );
  }

  if (error && !course) {
    return (
      <>
        <Navbar />
        <div className="px-4 py-24 text-center">
          <h2 className="text-2xl font-bold text-gray-800">
            Course not available
          </h2>
          <p className="mt-3 text-red-600">{error}</p>
          <Link href="/courses" className="mt-5 inline-block text-blue-700 underline">
            Back to courses
          </Link>
        </div>
        <Footer />
      </>
    );
  }

  if (!course) return null;

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-gray-50">
        <section className="bg-gradient-to-r from-blue-950 to-indigo-800 px-4 py-12 text-white">
          <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-3">
            <div className="space-y-5 md:col-span-2">
              <Link href="/courses" className="text-sm text-blue-200 hover:text-white">
                ← Back to courses
              </Link>

              <div>
                <span className="rounded-full bg-blue-700 px-3 py-1 text-xs font-semibold">
                  {course.category?.name ?? "General"}
                </span>
                <span className="ml-2 text-sm text-blue-200">
                  {course.level}
                </span>
              </div>

              <h1 className="text-3xl font-extrabold md:text-5xl">
                {course.title}
              </h1>

              <p className="max-w-3xl leading-7 text-blue-100">
                {course.description}
              </p>

              <div className="flex flex-wrap gap-5 text-sm text-blue-100">
                <span className="flex items-center gap-2">
                  <UserRound size={17} />
                  {course.instructor?.name ?? "Instructor"}
                </span>
                <span className="flex items-center gap-2">
                  <Clock3 size={17} />
                  {course.duration ? `${course.duration} hours` : "Self-paced"}
                </span>
                <span className="flex items-center gap-2">
                  <Star className="fill-yellow-400 text-yellow-400" size={17} />
                  {averageRating.toFixed(1)} / 5 ({reviews.length} reviews)
                </span>
              </div>
            </div>

            <div className="relative h-64 overflow-hidden rounded-2xl bg-white/10 md:h-72">
              {course.thumbnail ? (
                <Image
                  src={course.thumbnail}
                  alt={course.title}
                  fill
                  unoptimized
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <BookOpen size={70} />
                </div>
              )}
            </div>
          </div>
        </section>

        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-3">
          <div className="space-y-8 lg:col-span-2">
            <section className="rounded-2xl border bg-white p-6">
              <h2 className="mb-4 text-2xl font-bold text-gray-900">
                About This Course
              </h2>
              <p className="whitespace-pre-line leading-8 text-gray-600">
                {course.description}
              </p>
            </section>

            <section className="rounded-2xl border bg-white p-6">
              <h2 className="mb-5 text-2xl font-bold text-gray-900">
                Student Reviews
              </h2>

              <div className="mb-6 flex items-center gap-3">
                <span className="text-4xl font-extrabold text-gray-900">
                  {averageRating.toFixed(1)}
                </span>
                <div>
                  <div className="flex text-yellow-400">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={18}
                        className={star <= Math.round(averageRating) ? "fill-yellow-400" : ""}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-gray-500">
                    Based on {reviews.length} reviews
                  </p>
                </div>
              </div>

              {reviews.length === 0 ? (
                <p className="rounded-lg bg-gray-50 p-5 text-center text-gray-500">
                  No reviews yet. Be the first to review this course!
                </p>
              ) : (
                <div className="space-y-5">
                  {reviews.map((review) => (
                    <article key={review.id} className="border-t pt-5">
                      <div className="flex items-center justify-between gap-3">
                        <div className="font-semibold text-gray-800">
                          {review.student?.name ?? "Student"}
                        </div>
                        <span className="text-xs text-gray-500">
                          {new Date(review.created_at).toLocaleDateString()}
                        </span>
                      </div>

                      <div className="my-2 flex text-yellow-400">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={15}
                            className={star <= review.rating ? "fill-yellow-400" : ""}
                          />
                        ))}
                      </div>

                      {review.comment && (
                        <p className="text-sm leading-6 text-gray-600">
                          {review.comment}
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>

            {user?.role === "STUDENT" && (
              <section className="rounded-2xl border bg-white p-6">
                <h2 className="mb-5 text-xl font-bold text-gray-900">
                  Write a Review
                </h2>

                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Your Rating
                    </label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          aria-label={`Rate ${star} stars`}
                        >
                          <Star
                            size={28}
                            className={
                              star <= rating
                                ? "fill-yellow-400 text-yellow-400"
                                : "text-gray-300"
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
                    placeholder="Share your learning experience..."
                    className="w-full rounded-lg border p-3 text-sm outline-none focus:border-blue-500"
                  />

                  <button
                    disabled={reviewing}
                    className="rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
                  >
                    {reviewing ? "Submitting..." : "Submit Review"}
                  </button>
                </form>
              </section>
            )}
          </div>

          <aside className="h-fit rounded-2xl border bg-white p-6 shadow-sm lg:sticky lg:top-6">
            <p className="text-sm text-gray-500">Course Price</p>
            <p className="my-2 text-4xl font-extrabold text-blue-700">
              ৳{Number(course.price).toLocaleString("en-BD")}
            </p>

            <div className="my-6 space-y-4 border-y py-5 text-sm text-gray-600">
              <div className="flex justify-between">
                <span>Level</span>
                <strong>{course.level}</strong>
              </div>
              <div className="flex justify-between">
                <span>Duration</span>
                <strong>{course.duration ? `${course.duration} hours` : "Self-paced"}</strong>
              </div>
              <div className="flex justify-between">
                <span>Instructor</span>
                <strong>{course.instructor?.name ?? "Instructor"}</strong>
              </div>
              <div className="flex justify-between">
                <span>Rating</span>
                <strong>{averageRating.toFixed(1)} / 5</strong>
              </div>
            </div>

            {user?.role === "INSTRUCTOR" || user?.role === "ADMIN" ? (
              <p className="rounded-lg bg-gray-100 p-4 text-center text-sm text-gray-600">
                Enrollment is available for student accounts only.
              </p>
            ) : (
              <button
                onClick={handleEnrollment}
                disabled={enrolling}
                className="w-full rounded-xl bg-blue-700 px-5 py-4 font-bold text-white transition hover:bg-blue-800 disabled:opacity-50"
              >
                {enrolling ? "Processing..." : user ? "Enroll Now" : "Login to Enroll"}
              </button>
            )}

            {message && (
              <p className="mt-4 flex items-start gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                <CheckCircle2 size={18} className="shrink-0" />
                {message}
              </p>
            )}

            {error && (
              <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            )}
          </aside>
        </div>
      </main>
      <Footer />
    </>
  );
}
