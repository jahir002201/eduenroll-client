import type { UserRole } from "@/types/auth";

export function getDashboardPath(role: UserRole) {
  switch (role) {
    case "ADMIN":
      return "/admin/dashboard";
    case "INSTRUCTOR":
      return "/instructor/dashboard";
    default:
      return "/student/dashboard";
  }
}