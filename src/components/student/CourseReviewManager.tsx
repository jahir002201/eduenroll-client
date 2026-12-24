"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  Star,
  Pencil,
  Trash2,
  MessageSquare,
  LoaderCircle,
  Send,
} from "lucide-react";

import {
  createReview,
  deleteReview,
  getCourseReviews,
  updateReview,
} from "@/services/review.service";

import type { Review } from "@/types/review";
import { useAuth } from "@/context/AuthContext";

interface CourseReviewManagerProps {
  courseId: string;
  enrollmentStatus: string;
}

export default function CourseReviewManager({
  courseId,
  enrollmentStatus,
}: CourseReviewManagerProps) {
  const { user } = useAuth();

  const [reviews, setReviews] = useState<Review[]>([]);
  const [averageRating, setAverageRating] = useState(0);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const canReview = ["ACTIVE", "COMPLETED"].includes(enrollmentStatus);

  const ownReview = reviews.find(
    (review) => review.student_id === user?.id
  );

  async function loadReviews() {
    try {
      setError("");

      const data = await getCourseReviews(courseId);

      const safeReviews = Array.isArray(data.reviews)
        ? data.reviews
        : [];

      const safeAverage = Number(data.averageRating ?? 0);

      setReviews(safeReviews);
      setAverageRating(
        Number.isFinite(safeAverage) ? safeAverage : 0
      );
    } catch {
      setError("Unable to load reviews. Please try again.");
      setReviews([]);
      setAverageRating(0);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReviews();
  }, [courseId]);

  useEffect(() => {
    if (ownReview && !editing) {
      setRating(ownReview.rating);
      setComment(ownReview.comment ?? "");
    }
  }, [ownReview, editing]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setMessage("");
    setSubmitting(true);

    try {
      if (editing && ownReview) {
        await updateReview(ownReview.id, {
          rating,
          comment: comment.trim(),
        });

        setMessage("Your review has been updated.");
      } else {
        await createReview({
          courseId,
          rating,
          comment: comment.trim(),
        });

        setMessage("Thank you for sharing your experience!");
      }

      setEditing(false);
      await loadReviews();
    } catch (err: unknown) {
      const error = err as {
        response?: {
          data?: {
            message?: string;
            detail?: string;
          };
        };
      };

      setError(
        error.response?.data?.message ||
        error.response?.data?.detail ||
        "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleEdit() {
    if (!ownReview) return;

    setRating(ownReview.rating);
    setComment(ownReview.comment ?? "");
    setEditing(true);
    setMessage("");
    setError("");
  }

  async function handleDelete() {
    if (!ownReview) return;

    if (!window.confirm("Are you sure you want to delete your review?")) {
      return;
    }

    try {
      setDeleting(true);
      setError("");
      setMessage("");

      await deleteReview(ownReview.id);

      setRating(5);
      setComment("");
      setEditing(false);
      setMessage("Your review has been deleted.");

      await loadReviews();
    } catch (err: unknown) {
      const error = err as {
        response?: {
          data?: {
            message?: string;
            detail?: string;
          };
        };
      };

      setError(
        error.response?.data?.message ||
        error.response?.data?.detail ||
        "Failed to delete review."
      );
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-6 text-sm text-slate-500">
        <LoaderCircle size={17} className="animate-spin" />
        Loading student reviews...
      </div>
    );
  }

  return (
    <section className="mt-7 border-t border-slate-100 pt-7">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <MessageSquare size={19} className="text-blue-700" />
            <h3 className="text-lg font-extrabold text-slate-900">
              Student Reviews
            </h3>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Feedback from students who enrolled in this course.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-xl bg-amber-50 px-4 py-3">
          <Star size={24} fill="currentColor" className="text-amber-500" />

          <div>
            <p className="text-xl font-extrabold text-slate-900">
              {averageRating.toFixed(1)}
              <span className="text-sm font-medium text-slate-400">/5</span>
            </p>
            <p className="text-xs text-slate-500">
              {reviews.length} loaded reviews
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {message && (
        <div
          role="status"
          className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700"
        >
          {message}
        </div>
      )}

      {canReview && (
        <div className="mb-7 rounded-2xl border border-blue-100 bg-blue-50/40 p-5 sm:p-6">
          <h4 className="font-bold text-slate-900">
            {editing
              ? "Update your review"
              : ownReview
                ? "Your feedback"
                : "Share your experience"}
          </h4>

          {(!ownReview || editing) && (
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  How would you rate this course?
                </label>

                <div className="flex gap-1" role="group" aria-label="Course rating">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRating(value)}
                      aria-label={`Rate ${value} out of 5`}
                      aria-pressed={rating === value}
                      className="rounded-lg p-1 transition hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    >
                      <Star
                        size={29}
                        fill={value <= rating ? "currentColor" : "none"}
                        className={
                          value <= rating
                            ? "text-amber-400"
                            : "text-slate-300"
                        }
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor={`review-comment-${courseId}`}
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Your feedback
                </label>

                <textarea
                  id={`review-comment-${courseId}`}
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  rows={4}
                  maxLength={1000}
                  placeholder="What did you learn? How was your experience?"
                  className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                />

                <p className="mt-1 text-right text-xs text-slate-400">
                  {comment.length}/1000
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-800 disabled:opacity-50"
                >
                  {submitting ? (
                    <LoaderCircle size={17} className="animate-spin" />
                  ) : (
                    <Send size={16} />
                  )}

                  {submitting
                    ? "Saving..."
                    : editing
                      ? "Update Review"
                      : "Submit Review"}
                </button>

                {editing && (
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          )}

          {ownReview && !editing && (
            <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex gap-1">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star
                      key={index}
                      size={17}
                      fill={index < ownReview.rating ? "currentColor" : "none"}
                      className={
                        index < ownReview.rating
                          ? "text-amber-400"
                          : "text-slate-300"
                      }
                    />
                  ))}
                </div>

                <span className="text-xs font-semibold text-slate-400">
                  Your review
                </span>
              </div>

              <p className="mt-3 text-sm leading-6 text-slate-600">
                {ownReview.comment || "No written comment."}
              </p>

              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={handleEdit}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 transition hover:bg-blue-100"
                >
                  <Pencil size={14} />
                  Edit
                </button>

                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                >
                  {deleting ? (
                    <LoaderCircle size={14} className="animate-spin" />
                  ) : (
                    <Trash2 size={14} />
                  )}
                  Delete
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="space-y-4">
        {reviews
          .filter((review) => review.student_id !== user?.id)
          .map((review) => (
            <article
              key={review.id}
              className="rounded-2xl border border-slate-100 bg-white p-5 transition hover:border-slate-200 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-50 font-bold text-blue-700">
                    {review.student.name?.charAt(0)?.toUpperCase() || "S"}
                  </div>

                  <div>
                    <h4 className="font-bold text-slate-900">
                      {review.student.name}
                    </h4>
                    <p className="text-xs text-slate-400">
                      Verified student
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 gap-0.5">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star
                      key={index}
                      size={14}
                      fill={index < review.rating ? "currentColor" : "none"}
                      className={
                        index < review.rating
                          ? "text-amber-400"
                          : "text-slate-200"
                      }
                    />
                  ))}
                </div>
              </div>

              <p className="mt-4 text-sm leading-7 text-slate-600">
                {review.comment || "No written comment."}
              </p>
            </article>
          ))}

        {reviews.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-5 py-10 text-center">
            <MessageSquare
              size={30}
              className="mx-auto mb-3 text-slate-300"
            />
            <h4 className="font-bold text-slate-800">
              No reviews yet
            </h4>
            <p className="mt-1 text-sm text-slate-500">
              Be the first student to share feedback.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
