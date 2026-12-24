"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  GraduationCap,
  ArrowUpRight,
  LayoutDashboard,
  BookOpen,
  Home,
  LogOut,
} from "lucide-react";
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

  const dashboardPath = user ? getDashboardPath(user.role) : "";

  const navItems = [
    { label: "Home", href: "/", icon: Home },
    { label: "Courses", href: "/courses", icon: BookOpen },
  ];

  const isActive = (path: string) => pathname === path;

  const linkClass = (path: string) =>
    `relative flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition-all duration-300 ${
      isActive(path)
        ? "bg-indigo-50 text-indigo-700"
        : "text-slate-600 hover:bg-slate-50 hover:text-indigo-700"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/90 shadow-[0_4px_24px_rgba(15,23,42,0.04)] backdrop-blur-xl">

      <nav className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">

        {/* Premium Brand Logo */}
        <Link
          href="/"
          onClick={closeMenu}
          className="group flex shrink-0 items-center gap-3"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-200 transition-all duration-300 group-hover:-rotate-6 group-hover:scale-105">
            <GraduationCap size={26} strokeWidth={2.2} />
          </div>

          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
              Edu<span className="text-indigo-600">Enroll</span>
            </h1>
            <p className="hidden text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-400 sm:block">
              Learn · Grow · Succeed
            </p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-2 md:flex">

          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={linkClass(item.href)}
            >
              <item.icon size={16} />
              {item.label}
            </Link>
          ))}

          {!loading && user && (
            <>
              <Link
                href={dashboardPath}
                className={linkClass(dashboardPath)}
              >
                <LayoutDashboard size={16} />
                Dashboard
              </Link>

              <div className="mx-2 h-8 w-px bg-slate-200" />

              {/* User Profile */}
              <div className="flex items-center gap-3 rounded-full border border-slate-200 bg-slate-50/80 py-1.5 pl-3 pr-1.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white shadow-sm">
                  {user.name?.charAt(0)?.toUpperCase() || "U"}
                </div>

                <div className="max-w-28">
                  <p className="truncate text-sm font-bold text-slate-800">
                    {user.name}
                  </p>
                  <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                    {user.role}
                  </p>
                </div>

                <button
                  onClick={handleLogout}
                  className="rounded-full bg-white p-2.5 text-slate-500 shadow-sm transition-all duration-300 hover:bg-rose-50 hover:text-rose-600"
                  aria-label="Logout"
                  title="Logout"
                >
                  <LogOut size={17} />
                </button>
              </div>
            </>
          )}

          {!loading && !user && (
            <>
              <Link
                href="/login"
                className="ml-3 rounded-full px-5 py-2.5 text-sm font-semibold text-slate-600 transition-all duration-300 hover:bg-slate-50 hover:text-indigo-700"
              >
                Login
              </Link>

              <Link
                href="/register"
                className="group ml-1 flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200/70 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-300/60"
              >
                Get Started
                <ArrowUpRight
                  size={16}
                  className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition-all duration-300 hover:border-indigo-200 hover:bg-indigo-50 md:hidden"
        >
          <span className={`transition-transform duration-300 ${menuOpen ? "rotate-90" : ""}`}>
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </span>
        </button>
      </nav>

      {/* Smooth Mobile Navigation */}
      <div
        id="mobile-navigation"
        className={`grid overflow-hidden transition-[grid-template-rows,opacity] duration-300 ease-in-out md:hidden ${
          menuOpen
            ? "grid-rows-[1fr] opacity-100"
            : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="border-t border-slate-100 bg-white px-4 pb-5 pt-4 shadow-xl shadow-slate-900/5">

            <div className="mx-auto flex max-w-7xl flex-col gap-2">

              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenu}
                  className={linkClass(item.href) + " rounded-xl px-4 py-3.5"}
                >
                  <item.icon size={18} />
                  {item.label}
                </Link>
              ))}

              {!loading && user && (
                <>
                  <Link
                    href={dashboardPath}
                    onClick={closeMenu}
                    className={linkClass(dashboardPath) + " rounded-xl px-4 py-3.5"}
                  >
                    <LayoutDashboard size={18} />
                    Dashboard
                  </Link>

                  <div className="my-2 rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-violet-50 p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white">
                        {user.name?.charAt(0)?.toUpperCase() || "U"}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">
                          {user.name}
                        </p>
                        <p className="text-xs font-medium text-indigo-600">
                          {user.role}
                        </p>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3.5 text-left text-sm font-bold text-rose-600 transition-all duration-300 hover:bg-rose-100"
                  >
                    <LogOut size={18} />
                    Logout
                  </button>
                </>
              )}

              {!loading && !user && (
                <div className="mt-2 grid grid-cols-2 gap-3">
                  <Link
                    href="/login"
                    onClick={closeMenu}
                    className="rounded-xl border border-slate-200 px-4 py-3.5 text-center text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                  >
                    Login
                  </Link>

                  <Link
                    href="/register"
                    onClick={closeMenu}
                    className="flex items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-3 py-3.5 text-center text-sm font-bold text-white shadow-lg shadow-indigo-200"
                  >
                    Get Started
                    <ArrowUpRight size={15} />
                  </Link>
                </div>
              )}

            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
