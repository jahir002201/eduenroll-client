import api from "@/lib/api";
import type { EnrollmentListResponse } from "@/types/enrollment";

export async function enrollInCourse(courseId: string) {
  const response = await api.post("/enrollments", { courseId });
  return response.data;
}

export async function getMyEnrollments(page = 1, limit = 50) {
  const response = await api.get<{
    success: boolean;
    data: EnrollmentListResponse;
  }>("/enrollments/my-enrollments", {
    params: { page, limit },
  });

  return response.data.data;
}
