import api from "@/lib/api";
import type { Category, Course, CourseQuery, Pagination } from "@/types/course";

interface CourseListResponse {
  success: boolean;
  message: string;
  data: {
    courses: Course[];
    pagination: Pagination;
  };
}

interface CategoryListResponse {
  success: boolean;
  message: string;
  data: {
    categories: Category[];
  } | Category[];
}

export async function getCourses(params: CourseQuery = {}) {
  const response = await api.get<CourseListResponse>("/courses", {
    params,
  });

  return response.data.data;
}

export async function getCategories(): Promise<Category[]> {
  const response = await api.get<CategoryListResponse>("/categories");
  const data = response.data.data;

  return Array.isArray(data) ? data : data.categories;
}


export async function getCourseBySlug(slug: string): Promise<Course> {
  const response = await api.get<{
    success: boolean;
    data: Course;
  }>(`/courses/${slug}`);

  return response.data.data;
}
