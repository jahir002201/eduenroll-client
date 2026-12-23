"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getDashboardPath } from "@/lib/dashboard-redirect";

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  return (
    <header className="sticky top-0 z-50 border-b bg-white shadow-sm">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="text-2xl font-bold text-blue-600">
          EduEnroll
        </Link>

        <div className="flex items-center gap-6">
          <Link href="/" className="text-sm font-medium hover:text-blue-600">
            Home
          </Link>

          <Link href="/courses" className="text-sm font-medium hover:text-blue-600">
            Courses
          </Link>

          {!loading && user && (
            <>
              <Link
                href={getDashboardPath(user.role)}
                className="text-sm font-medium hover:text-blue-600"
              >
                Dashboard
              </Link>

              <span className="hidden text-sm text-slate-600 sm:block">
                {user.name}
              </span>

              <button
                onClick={handleLogout}
                className="rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-100"
              >
                Logout
              </button>
            </>
          )}

          {!loading && !user && (
            <>
              <Link href="/login" className="text-sm font-medium">
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}