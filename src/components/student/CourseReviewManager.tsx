"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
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
  const [averageRating, setAverageRating] = useState<number>(0);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const canReview = ["ACTIVE", "COMPLETED"].includes(enrollmentStatus);

  const ownReview = reviews.find(
    (review) => review.student_id === user?.id
  );

  const loadReviews = async () => {
    try {
      setError("");

      const data = await getCourseReviews(courseId);

      setReviews(Array.isArray(data.reviews) ? data.reviews : []);

      const safeAverage = Number(data.averageRating ?? 0);

      setAverageRating(
        Number.isFinite(safeAverage) ? safeAverage : 0
      );
    } catch {
      setError("Failed to load reviews.");
      setReviews([]);
      setAverageRating(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, [courseId]);

  useEffect(() => {
    if (ownReview && !editing) {
      setRating(ownReview.rating);
      setComment(ownReview.comment ?? "");
    }
  }, [ownReview, editing]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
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

        setMessage("Review updated successfully.");
      } else {
        await createReview({
          courseId,
          rating,
          comment: comment.trim(),
        });

        setMessage("Review submitted successfully.");
      }

      setEditing(false);
      await loadReviews();
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        "Something went wrong."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = () => {
    if (!ownReview) return;

    setRating(ownReview.rating);
    setComment(ownReview.comment ?? "");
    setEditing(true);
    setMessage("");
    setError("");
  };

  const handleDelete = async () => {
    if (!ownReview) return;

    if (!window.confirm("Are you sure you want to delete your review?")) {
      return;
    }

    try {
      setError("");
      setMessage("");

      await deleteReview(ownReview.id);

      setRating(5);
      setComment("");
      setEditing(false);
      setMessage("Review deleted successfully.");

      await loadReviews();
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        "Failed to delete review."
      );
    }
  };

  if (loading) {
    return (
      <p className="py-4 text-sm text-gray-500">
        Loading reviews...
      </p>
    );
  }

  return (
    <section className="mt-5 border-t border-gray-200 pt-5">
      <h3 className="text-lg font-semibold text-gray-900">
        Student Reviews
      </h3>

      <p className="mt-1 text-sm text-gray-600">
        Average Rating: {averageRating.toFixed(1)} / 5
        {" "}({reviews.length} reviews)
      </p>

      {error && (
        <p className="mt-3 text-sm text-red-600">{error}</p>
      )}

      {message && (
        <p className="mt-3 text-sm text-green-600">{message}</p>
      )}

      {canReview && (
        <div className="mt-4 rounded-lg border border-gray-200 p-4">
          <h4 className="mb-3 font-medium">
            {editing
              ? "Edit Your Review"
              : ownReview
                ? "Your Review"
                : "Write a Review"}
          </h4>

          {(!ownReview || editing) && (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Rating
                </label>

                <select
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="w-full rounded-md border border-gray-300 p-2"
                >
                  {[5, 4, 3, 2, 1].map((value) => (
                    <option key={value} value={value}>
                      {value} / 5
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Comment
                </label>

                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={3}
                  placeholder="Share your experience..."
                  className="w-full rounded-md border border-gray-300 p-2"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-md bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
                >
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
                    className="rounded-md border px-4 py-2 text-sm"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          )}

          {ownReview && !editing && (
            <div>
              <p className="text-sm text-gray-700">
                Rating: {ownReview.rating}/5
              </p>

              <p className="mt-1 text-sm text-gray-600">
                {ownReview.comment || "No comment provided."}
              </p>

              <div className="mt-3 flex gap-2">
                <button
                  onClick={handleEdit}
                  className="rounded-md bg-blue-600 px-3 py-2 text-sm text-white"
                >
                  Edit
                </button>

                <button
                  onClick={handleDelete}
                  className="rounded-md bg-red-600 px-3 py-2 text-sm text-white"
                >
                  Delete
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="mt-5 space-y-3">
        {reviews
          .filter((review) => review.student_id !== user?.id)
          .map((review) => (
            <article
              key={review.id}
              className="rounded-lg bg-gray-50 p-4"
            >
              <p className="font-medium text-gray-900">
                {review.student.name}
              </p>

              <p className="mt-1 text-sm text-amber-600">
                {"★".repeat(review.rating)}
                {"☆".repeat(5 - review.rating)}
              </p>

              <p className="mt-2 text-sm text-gray-600">
                {review.comment || "No comment provided."}
              </p>
            </article>
          ))}

        {reviews.length === 0 && (
          <p className="text-sm text-gray-500">
            No reviews yet.
          </p>
        )}
      </div>
    </section>
  );
}
