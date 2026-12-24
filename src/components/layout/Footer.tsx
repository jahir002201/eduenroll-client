"use client";

import Link from "next/link";
import {
  GraduationCap,
  ArrowUpRight,
  BookOpen,
  Home,
  Mail,
  Heart,
} from "lucide-react";
import DateYear from "../DateYear";

const Footer = () => {
  return (
    <footer className="relative overflow-hidden bg-[#0B1120] text-slate-400">

      {/* Decorative Background */}
      <div className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full bg-indigo-600/10 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-32 -left-32 h-80 w-80 rounded-full bg-violet-600/10 blur-[100px]" />

      <div className="relative mx-auto max-w-7xl px-6 pt-16 pb-8">

        {/* Main Footer */}
        <div className="grid grid-cols-1 gap-12 border-b border-white/10 pb-12 sm:grid-cols-2 lg:grid-cols-4">

          {/* Brand */}
          <div className="lg:col-span-2">
            <Link href="/" className="group inline-flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-900/40 transition duration-300 group-hover:scale-105">
                <GraduationCap size={27} />
              </div>

              <span className="text-2xl font-extrabold tracking-tight text-white">
                Edu<span className="text-indigo-400">Enroll</span>
              </span>
            </Link>

            <p className="mt-5 max-w-md text-sm leading-7 text-slate-400">
              Empowering learners with quality education, expert instructors,
              and practical skills to build a brighter future.
            </p>

            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-slate-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Learn. Grow. Succeed.
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-5 text-sm font-bold uppercase tracking-widest text-white">
              Explore
            </h3>

            <ul className="space-y-4 text-sm">
              <li>
                <Link
                  href="/"
                  className="group inline-flex items-center gap-2 transition-colors hover:text-indigo-400"
                >
                  <Home size={15} />
                  Home
                  <ArrowUpRight size={13} className="opacity-0 transition group-hover:opacity-100" />
                </Link>
              </li>

              <li>
                <Link
                  href="/courses"
                  className="group inline-flex items-center gap-2 transition-colors hover:text-indigo-400"
                >
                  <BookOpen size={15} />
                  Explore Courses
                  <ArrowUpRight size={13} className="opacity-0 transition group-hover:opacity-100" />
                </Link>
              </li>

              <li>
                <Link
                  href="/login"
                  className="group inline-flex items-center gap-2 transition-colors hover:text-indigo-400"
                >
                  Login
                  <ArrowUpRight size={13} className="opacity-0 transition group-hover:opacity-100" />
                </Link>
              </li>

              <li>
                <Link
                  href="/register"
                  className="group inline-flex items-center gap-2 transition-colors hover:text-indigo-400"
                >
                  Get Started
                  <ArrowUpRight size={13} className="opacity-0 transition group-hover:opacity-100" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-5 text-sm font-bold uppercase tracking-widest text-white">
              Get in Touch
            </h3>

            <p className="text-sm leading-7 text-slate-400">
              Have questions about learning or courses? We are here to help.
            </p>

            <div className="mt-5 flex items-center gap-3 text-sm text-slate-300">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 text-indigo-400">
                <Mail size={17} />
              </span>
              Contact our team
            </div>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="flex flex-col items-center justify-between gap-4 pt-7 text-center sm:flex-row sm:text-left">

          <p className="text-xs leading-6 text-slate-500">
            © <DateYear /> EduEnroll. All rights reserved.
          </p>

          <p className="flex items-center gap-1.5 text-xs text-slate-500">
            Crafted with
            <Heart size={13} className="fill-rose-500 text-rose-500" />
            for lifelong learners.
          </p>

        </div>
      </div>
    </footer>
  );
};

export default Footer;
