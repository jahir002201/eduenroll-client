"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getDashboardPath } from "@/lib/dashboard-redirect";

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = async () => {
    closeMenu();
    await logout();
    router.replace("/login");
  };

  const linkClass = (path: string) =>
    `text-sm font-medium transition-colors ${
      pathname === path
        ? "text-blue-600"
        : "text-slate-700 hover:text-blue-600"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white shadow-sm">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">

        {/* Logo */}
        <Link
          href="/"
          onClick={closeMenu}
          className="text-xl font-bold text-blue-600 sm:text-2xl"
        >
          EduEnroll
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-6 md:flex">
          <Link href="/" className={linkClass("/")}>
            Home
          </Link>

          <Link href="/courses" className={linkClass("/courses")}>
            Courses
          </Link>

          {!loading && user && (
            <>
              <Link
                href={getDashboardPath(user.role)}
                className={linkClass(getDashboardPath(user.role))}
              >
                Dashboard
              </Link>

              <span className="max-w-36 truncate text-sm text-slate-600">
                {user.name}
              </span>

              <button
                onClick={handleLogout}
                className="rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100"
              >
                Logout
              </button>
            </>
          )}

          {!loading && !user && (
            <>
              <Link href="/login" className={linkClass("/login")}>
                Login
              </Link>

              <Link
                href="/register"
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          className="rounded-lg p-2 text-slate-700 transition hover:bg-slate-100 md:hidden"
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-gray-200 bg-white px-4 py-4 shadow-lg md:hidden"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-1">

            <Link
              href="/"
              onClick={closeMenu}
              className={`${linkClass("/")} rounded-lg px-3 py-3 hover:bg-slate-50`}
            >
              Home
            </Link>

            <Link
              href="/courses"
              onClick={closeMenu}
              className={`${linkClass("/courses")} rounded-lg px-3 py-3 hover:bg-slate-50`}
            >
              Courses
            </Link>

            {!loading && user && (
              <>
                <Link
                  href={getDashboardPath(user.role)}
                  onClick={closeMenu}
                  className={`${linkClass(getDashboardPath(user.role))} rounded-lg px-3 py-3 hover:bg-slate-50`}
                >
                  Dashboard
                </Link>

                <div className="border-t border-gray-100 px-3 py-3">
                  <p className="text-sm font-medium text-slate-800">
                    {user.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {user.role}
                  </p>
                </div>

                <button
                  onClick={handleLogout}
                  className="w-full rounded-lg bg-red-50 px-3 py-3 text-left text-sm font-semibold text-red-600 transition hover:bg-red-100"
                >
                  Logout
                </button>
              </>
            )}

            {!loading && !user && (
              <>
                <Link
                  href="/login"
                  onClick={closeMenu}
                  className={`${linkClass("/login")} rounded-lg px-3 py-3 hover:bg-slate-50`}
                >
                  Login
                </Link>

                <Link
                  href="/register"
                  onClick={closeMenu}
                  className="mt-2 rounded-lg bg-blue-600 px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
