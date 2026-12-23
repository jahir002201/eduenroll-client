import api from "@/lib/api";
import type {
  CourseFormData,
  InstructorCourse,
  InstructorEnrollment,
} from "@/types/instructor";
import type { Category } from "@/types/course";

function unwrapList<T>(data: unknown, key: string): T[] {
  if (Array.isArray(data)) return data as T[];

  if (data && typeof data === "object") {
    const record = data as Record<string, unknown>;

    if (Array.isArray(record[key])) return record[key] as T[];
    if (Array.isArray(record.items)) return record.items as T[];
  }

  return [];
}

export async function getInstructorCourses(): Promise<InstructorCourse[]> {
  const response = await api.get("/courses/instructor/my-courses");
  return unwrapList<InstructorCourse>(response.data.data, "courses");
}

export async function getInstructorEnrollments(): Promise<InstructorEnrollment[]> {
  const response = await api.get("/enrollments/instructor");
  return unwrapList<InstructorEnrollment>(response.data.data, "enrollments");
}

export async function getCourseCategories(): Promise<Category[]> {
  const response = await api.get("/categories");
  return unwrapList<Category>(response.data.data, "categories");
}

export async function createInstructorCourse(data: CourseFormData) {
  const response = await api.post("/courses", data);
  return response.data;
}

export async function updateInstructorCourse(
  id: string,
  data: Partial<CourseFormData>,
) {
  const response = await api.patch(`/courses/${id}`, data);
  return response.data;
}

export async function deleteInstructorCourse(id: string) {
  const response = await api.delete(`/courses/${id}`);
  return response.data;
}

export async function updateCoursePublishStatus(
  id: string,
  isPublished: boolean,
) {
  const response = await api.patch(`/courses/${id}/publish`, {
    isPublished,
  });

  return response.data;
}

export async function completeInstructorEnrollment(id: string) {
  const response = await api.patch(
    `/enrollments/${id}/complete`,
  );

  return response.data;
}