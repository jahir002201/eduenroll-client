"use client";

import { useEffect, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  RefreshCw,
  BookOpen,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import CourseCard from "./CourseCard";
import { getCategories, getCourses } from "@/services/course.service";

import type {
  Category,
  Course,
  CourseLevel,
  Pagination,
} from "@/types/course";

const initialPagination: Pagination = {
  page: 1,
  limit: 9,
  total: 0,
  totalPages: 0,
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition-all placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/10";

export default function CourseListing() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [pagination, setPagination] = useState(initialPagination);

  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [level, setLevel] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, [reload]);

  useEffect(() => {
    let active = true;

    async function loadCourses() {
      try {
        setLoading(true);
        setError("");

        const result = await getCourses({
          search: search || undefined,
          categoryId: categoryId || undefined,
          level: (level || undefined) as CourseLevel | undefined,
          minPrice: minPrice ? Number(minPrice) : undefined,
          maxPrice: maxPrice ? Number(maxPrice) : undefined,
          sortBy: sortBy as "createdAt" | "price" | "title",
          sortOrder: sortOrder as "asc" | "desc",
          page,
          limit: 9,
        });

        if (active) {
          setCourses(result.courses);
          setPagination(result.pagination);
        }
      } catch {
        if (active) {
          setError("Unable to load courses. Please try again.");
          setCourses([]);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadCourses();

    return () => {
      active = false;
    };
  }, [search, categoryId, level, minPrice, maxPrice, sortBy, sortOrder, page]);

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
  }

  function resetFilters() {
    setSearch("");
    setCategoryId("");
    setLevel("");
    setMinPrice("");
    setMaxPrice("");
    setSortBy("createdAt");
    setSortOrder("desc");
    setPage(1);
  }

  return (
    <section className="min-h-screen bg-[#F8FAFC]">

      {/* Hero */}
      <div className="relative overflow-hidden bg-[#111936] px-4 py-20 text-center text-white">

        <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full bg-indigo-500/20 blur-[100px]" />
        <div className="pointer-events-none absolute -bottom-40 -left-20 h-80 w-80 rounded-full bg-violet-500/20 blur-[100px]" />

        <div className="relative mx-auto max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-indigo-200 backdrop-blur">
            <Sparkles size={14} />
            Learn. Grow. Achieve.
          </span>

          <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl">
            Discover Your Next
            <span className="block bg-gradient-to-r from-indigo-300 to-violet-300 bg-clip-text text-transparent">
              Learning Journey
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
            Explore expert-led courses, develop practical skills, and take
            the next step toward your career goals.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">

        {/* Filter Panel */}
        <form
          onSubmit={handleSearch}
          className="relative -mt-20 mb-12 rounded-2xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-900/5 sm:p-7"
        >
          <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <SlidersHorizontal size={21} />
              </div>

              <div>
                <h2 className="font-bold text-slate-900">
                  Find Your Perfect Course
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Customize your learning preferences
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={resetFilters}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold text-slate-500 transition hover:bg-slate-100 hover:text-indigo-600"
            >
              <RefreshCw size={14} />
              Reset Filters
            </button>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

            {/* Search */}
            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Search Courses
              </label>

              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="What do you want to learn?"
                  className={`${inputClass} pl-11`}
                />
              </div>
            </div>

            {/* Category */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Category
              </label>

              <select
                value={categoryId}
                onChange={(e) => {
                  setCategoryId(e.target.value);
                  setPage(1);
                }}
                className={inputClass}
              >
                <option value="">All Categories</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Level */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Difficulty Level
              </label>

              <select
                value={level}
                onChange={(e) => {
                  setLevel(e.target.value);
                  setPage(1);
                }}
                className={inputClass}
              >
                <option value="">All Levels</option>
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </select>
            </div>

            {/* Price */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Minimum Price (৳)
              </label>
              <input
                type="number"
                min="0"
                value={minPrice}
                onChange={(e) => {
                  setMinPrice(e.target.value);
                  setPage(1);
                }}
                placeholder="Minimum"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Maximum Price (৳)
              </label>
              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  setPage(1);
                }}
                placeholder="Maximum"
                className={inputClass}
              />
            </div>

            {/* Sorting */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Sort By
              </label>
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setPage(1);
                }}
                className={inputClass}
              >
                <option value="createdAt">Newest First</option>
                <option value="price">Price</option>
                <option value="title">Course Name</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Sort Order
              </label>
              <select
                value={sortOrder}
                onChange={(e) => {
                  setSortOrder(e.target.value);
                  setPage(1);
                }}
                className={inputClass}
              >
                <option value="desc">Descending</option>
                <option value="asc">Ascending</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:bg-indigo-700 hover:shadow-indigo-600/30 sm:w-auto"
          >
            <Search size={17} />
            Search Courses
          </button>
        </form>

        {/* Course Heading */}
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-indigo-600">
              Start Learning Today
            </p>

            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Explore Courses
            </h2>

            {!loading && (
              <p className="mt-2 text-sm text-slate-500">
                Showing {courses.length} of {pagination.total} available courses
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600">
            <BookOpen size={17} className="text-indigo-500" />
            {pagination.total} Courses
          </div>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-[420px] animate-pulse rounded-2xl border border-slate-100 bg-white"
              >
                <div className="h-52 rounded-t-2xl bg-slate-200" />
                <div className="space-y-4 p-5">
                  <div className="h-4 w-1/3 rounded bg-slate-200" />
                  <div className="h-6 rounded bg-slate-200" />
                  <div className="h-4 rounded bg-slate-200" />
                  <div className="h-10 rounded bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-100 bg-white p-10 text-center">
            <p className="font-semibold text-red-600">{error}</p>
            <button
              onClick={() => setReload((value) => value + 1)}
              className="mt-4 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-700"
            >
              Try Again
            </button>
          </div>
        ) : courses.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-5 py-20 text-center">
            <Search size={42} className="mx-auto mb-4 text-slate-300" />

            <h3 className="text-xl font-bold text-slate-900">
              No Courses Found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Try adjusting your search criteria or filters.
            </p>

            <button
              onClick={resetFilters}
              className="mt-6 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-indigo-700"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>

            {/* Pagination */}
            <div className="mt-12 flex flex-wrap items-center justify-center gap-4">

              <button
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={17} />
                Previous
              </button>

              <span className="rounded-xl bg-indigo-50 px-5 py-3 text-sm font-bold text-indigo-700">
                {pagination.page} / {pagination.totalPages || 1}
              </span>

              <button
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((current) => current + 1)}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={17} />
              </button>

            </div>
          </>
        )}
      </div>
    </section>
  );
}
