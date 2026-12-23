import api from "@/lib/api";
import type {
  AdminCourse,
  AdminEnrollment,
  AdminPayment,
  AdminStats,
  AdminUser,
} from "@/types/admin";
import type { UserRole } from "@/types/auth";

function getList<T>(data: unknown, key: string): T[] {
  if (Array.isArray(data)) return data as T[];

  if (data && typeof data === "object") {
    const record = data as Record<string, unknown>;
    if (Array.isArray(record[key])) return record[key] as T[];
  }

  return [];
}

export async function getAdminDashboardStats(): Promise<AdminStats> {
  const response = await api.get("/users/admin/dashboard");
  const data = response.data.data;

  return data.stats ?? data;
}

export async function getAdminUsers(params?: {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
}) {
  const response = await api.get("/users", { params });

  return {
    users: getList<AdminUser>(response.data.data, "users"),
    pagination: response.data.data?.pagination,
  };
}

export async function changeUserRole(id: string, role: UserRole) {
  const response = await api.patch(`/users/${id}/role`, { role });
  return response.data;
}

export async function toggleUserBlock(id: string, isBlocked: boolean) {
  const response = await api.patch(`/users/${id}/block`, { isBlocked });
  return response.data;
}

export async function getAdminCourses(): Promise<AdminCourse[]> {
  const response = await api.get("/courses/admin/all");
  return getList<AdminCourse>(response.data.data, "courses");
}

export async function getAdminEnrollments(): Promise<AdminEnrollment[]> {
  const response = await api.get("/enrollments/admin/all");
  return getList<AdminEnrollment>(response.data.data, "enrollments");
}

export async function getAdminPayments(): Promise<AdminPayment[]> {
  const response = await api.get("/payments/admin/all");
  return getList<AdminPayment>(response.data.data, "payments");
}

export async function createCategory(data: {
  name: string;
  slug: string;
}) {
  const response = await api.post("/categories", data);
  return response.data;
}

export async function updateCategory(
  id: string,
  data: { name: string; slug: string },
) {
  const response = await api.patch(`/categories/${id}`, data);
  return response.data;
}

export async function deleteCategory(id: string) {
  const response = await api.delete(`/categories/${id}`);
  return response.data;
}