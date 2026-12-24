import Link from "next/link";
import Image from "next/image";
import { Clock3, BookOpen, Star, ArrowUpRight } from "lucide-react";
import type { Course } from "@/types/course";

interface Props {
  course: Course;
}

export default function CourseCard({ course }: Props) {
  const price = Number(course.price);
  const rating = Number(course.averageRating) || 0;

  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-950/5">

      <Link href={`/courses/${course.slug}`} className="block">

        {/* Thumbnail */}
        <div className="relative h-52 overflow-hidden bg-slate-100">
          {course.thumbnail ? (
            <Image
              src={course.thumbnail}
              alt={course.title}
              fill
              unoptimized
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-indigo-50 to-violet-100">
              <BookOpen size={48} className="text-indigo-300" />
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-transparent opacity-70" />

          <span className="absolute left-4 top-4 rounded-full border border-white/30 bg-white/90 px-3 py-1.5 text-xs font-bold text-indigo-700 shadow-sm backdrop-blur">
            {course.category?.name ?? "General"}
          </span>

          <span className="absolute bottom-4 right-4 rounded-lg bg-slate-950/70 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
            {course.level}
          </span>
        </div>

        {/* Content */}
        <div className="p-5">

          <div className="mb-3 flex items-center gap-4 text-xs font-medium text-slate-500">
            <span className="flex items-center gap-1.5">
              <Clock3 size={15} className="text-indigo-500" />
              {course.duration ? `${course.duration} hours` : "Self-paced"}
            </span>

            <span className="flex items-center gap-1.5">
              <Star size={15} className="fill-amber-400 text-amber-400" />
              {rating > 0 ? rating.toFixed(1) : "New"}
            </span>
          </div>

          <h2 className="line-clamp-2 min-h-14 text-lg font-bold leading-7 text-slate-900 transition-colors group-hover:text-indigo-700">
            {course.title}
          </h2>

          <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-6 text-slate-500">
            {course.description}
          </p>

          {/* Instructor and Price */}
          <div className="mt-5 flex items-end justify-between gap-3 border-t border-slate-100 pt-4">

            <div className="min-w-0">
              <p className="text-xs text-slate-400">Course Instructor</p>
              <p className="mt-1 truncate text-sm font-semibold text-slate-700">
                {course.instructor?.name ?? "EduEnroll Instructor"}
              </p>
            </div>

            <div className="shrink-0 text-right">
              <p className="text-xs text-slate-400">Course Fee</p>
              <p className="mt-1 text-xl font-extrabold tracking-tight text-indigo-700">
                ৳{price.toLocaleString("en-BD")}
              </p>
            </div>
          </div>

          {/* CTA */}
          <div className="mt-5 flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 transition-colors group-hover:bg-indigo-50">
            <span className="text-sm font-bold text-slate-700 transition-colors group-hover:text-indigo-700">
              Explore Course
            </span>
            <ArrowUpRight
              size={18}
              className="text-slate-400 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-indigo-600"
            />
          </div>

        </div>
      </Link>
    </article>
  );
}
