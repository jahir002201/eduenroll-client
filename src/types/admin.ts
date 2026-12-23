import type { UserRole } from "./auth";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isBlocked: boolean;
  avatar?: string | null;
  created_at?: string;
}

export interface AdminStats {
  totalUsers: number;
  totalStudents: number;
  totalInstructors: number;
  totalCourses: number;
  publishedCourses: number;
  totalEnrollments: number;
  activeEnrollments: number;
  totalPayments: number;
  successfulPayments: number;
  totalRevenue: number | string;
}

export interface AdminEnrollment {
  id: string;
  status: string;
  enrolled_at?: string;
  student?: {
    id: string;
    name: string;
    email: string;
  };
  course?: {
    id: string;
    title: string;
    slug: string;
  };
}

export interface AdminPayment {
  id: string;
  amount: string | number;
  currency: string;
  status: string;
  gateway: string;
  transactionId: string;
  created_at?: string;
  user?: {
    id: string;
    name: string;
    email: string;
  };
  enrollment?: {
    id: string;
    course?: {
      title: string;
    };
  };
}

export interface AdminCourse {
  id: string;
  title: string;
  slug: string;
  price: string | number;
  level: string;
  isPublished: boolean;
  instructor?: {
    name: string;
    email?: string;
  };
  category?: {
    name: string;
  };
}
