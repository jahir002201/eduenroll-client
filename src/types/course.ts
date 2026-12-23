export type CourseLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface Instructor {
  id: string;
  name: string;
  avatar?: string | null;
}

export interface Course {
  id: string;
  title: string;
  slug: string;
  description: string;
  thumbnail: string | null;
  price: string | number;
  level: CourseLevel;
  duration: number | null;
  isPublished: boolean;
  category: Category;
  instructor: Instructor;
  _count?: {
    enrollments?: number;
    reviews?: number;
  };
  averageRating?: number;
  created_at: string;
  updated_at: string;
}

export interface CourseQuery {
  search?: string;
  categoryId?: string;
  level?: CourseLevel;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: "createdAt" | "price" | "title";
  sortOrder?: "asc" | "desc";
  page?: number;
  limit?: number;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
