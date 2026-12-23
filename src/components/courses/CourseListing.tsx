"use client";

import { useEffect, useState } from "react";
import { Search, SlidersHorizontal, RefreshCw } from "lucide-react";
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
    <section className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-blue-900 to-indigo-700 px-4 py-16 text-center text-white">
        <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-blue-200">
          Learn. Grow. Achieve.
        </p>
        <h1 className="text-3xl font-extrabold md:text-5xl">
          Explore Our Courses
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-blue-100">
          Discover expert-led courses and build the skills you need for your
          future.
        </p>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10">
        <form
          onSubmit={handleSearch}
          className="mb-8 rounded-2xl border bg-white p-5 shadow-sm"
        >
          <div className="mb-5 flex items-center gap-2 font-bold text-gray-800">
            <SlidersHorizontal size={20} />
            Find Your Course
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Search courses
              </label>
              <div className="flex rounded-lg border px-3 focus-within:border-blue-500">
                <Search className="mt-3 text-gray-400" size={18} />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by course title..."
                  className="w-full bg-transparent p-3 text-sm outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Category
              </label>
              <select
                value={categoryId}
                onChange={(e) => {
                  setCategoryId(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-lg border bg-white p-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="">All Categories</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Level
              </label>
              <select
                value={level}
                onChange={(e) => {
                  setLevel(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-lg border bg-white p-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="">All Levels</option>
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Minimum Price (৳)
              </label>
              <input
                type="number"
                min="0"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="Minimum"
                className="w-full rounded-lg border p-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Maximum Price (৳)
              </label>
              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="Maximum"
                className="w-full rounded-lg border p-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Sort By
              </label>
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-lg border bg-white p-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="createdAt">Newest</option>
                <option value="price">Price</option>
                <option value="title">Course Name</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Sort Order
              </label>
              <select
                value={sortOrder}
                onChange={(e) => {
                  setSortOrder(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-lg border bg-white p-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="desc">Descending</option>
                <option value="asc">Ascending</option>
              </select>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="submit"
              className="rounded-lg bg-blue-700 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800"
            >
              <span className="flex items-center gap-2">
                <Search size={16} /> Search Courses
              </span>
            </button>

            <button
              type="button"
              onClick={resetFilters}
              className="flex items-center gap-2 rounded-lg border px-6 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-100"
            >
              <RefreshCw size={16} /> Reset Filters
            </button>
          </div>
        </form>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Available Courses
            </h2>
            {!loading && (
              <p className="mt-1 text-sm text-gray-500">
                {pagination.total} courses found
              </p>
            )}
          </div>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-96 animate-pulse rounded-2xl bg-gray-200"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center text-red-700">
            {error}
            <button
              onClick={() => setReload((value) => value + 1)}
              className="ml-2 font-bold underline"
            >
              Retry
            </button>
          </div>
        ) : courses.length === 0 ? (
          <div className="rounded-2xl border bg-white px-5 py-16 text-center">
            <Search className="mx-auto mb-4 text-gray-400" size={40} />
            <h3 className="text-xl font-bold text-gray-800">
              No courses found
            </h3>
            <p className="mt-2 text-gray-500">
              Try changing your search or filters.
            </p>
            <button
              onClick={resetFilters}
              className="mt-5 rounded-lg bg-blue-700 px-5 py-2.5 font-semibold text-white"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
                className="rounded-lg border bg-white px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <span className="px-4 text-sm text-gray-600">
                Page {pagination.page} of {pagination.totalPages || 1}
              </span>

              <button
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-lg border bg-white px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
