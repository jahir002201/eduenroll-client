import api from "@/lib/api";

export async function enrollInCourse(courseId: string) {
  const response = await api.post("/enrollments", { courseId });
  return response.data;
}
