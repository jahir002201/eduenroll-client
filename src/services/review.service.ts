import api from "@/lib/api";
import type { ReviewListResponse } from "@/types/review";

export async function getCourseReviews(courseId: string) {
  const response = await api.get<{
    success: boolean;
    data: ReviewListResponse;
  }>(`/reviews/course/${courseId}`);

  return response.data.data;
}

export async function createReview(data: {
  courseId: string;
  rating: number;
  comment?: string;
}) {
  const response = await api.post("/reviews", data);
  return response.data;
}


export async function updateReview(
  id: string,
  data: {
    rating: number;
    comment?: string;
  },
) {
  const response = await api.patch(`/reviews/${id}`, data);
  return response.data;
}

export async function deleteReview(id: string) {
  const response = await api.delete(`/reviews/${id}`);
  return response.data;
}