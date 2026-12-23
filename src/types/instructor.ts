import type { Course, Category, CourseLevel } from "./course";

export interface CourseFormData {
  title: string;
  slug: string;
  description: string;
  thumbnail: string;
  price: number;
  level: CourseLevel;
  duration: number;
  categoryId: string;
}

export interface InstructorCourse extends Course {
  isPublished: boolean;
}

export interface InstructorEnrollment {
  id: string;
  status: string;
  enrolled_at: string;
  student: {
    id: string;
    name: string;
    email: string;
    avatar?: string | null;
  };
  course: {
    id: string;
    title: string;
    slug: string;
    price: number | string;
  };
}

export interface InstructorDashboardData {
  courses: InstructorCourse[];
  enrollments: InstructorEnrollment[];
  categories: Category[];
}
