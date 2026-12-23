import Link from "next/link";
import Image from "next/image";
import { Clock3, BookOpen, Star } from "lucide-react";
import type { Course } from "@/types/course";

interface Props {
  course: Course;
}

export default function CourseCard({ course }: Props) {
  const price = Number(course.price);

  return (
    <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <Link href={`/courses/${course.slug}`} className="block">
        <div className="relative h-52 bg-gray-100">
          {course.thumbnail ? (
            <Image
              src={course.thumbnail}
              alt={course.title}
              fill
              unoptimized
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <BookOpen size={48} className="text-gray-400" />
            </div>
          )}
        </div>

        <div className="space-y-3 p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              {course.category?.name ?? "General"}
            </span>
            <span className="text-xs font-medium text-gray-500">
              {course.level}
            </span>
          </div>

          <h2 className="line-clamp-2 min-h-14 text-lg font-bold text-gray-900">
            {course.title}
          </h2>

          <p className="line-clamp-2 text-sm text-gray-600">
            {course.description}
          </p>

          <div className="flex items-center justify-between text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <Clock3 size={16} />
              {course.duration ? `${course.duration} hours` : "Self-paced"}
            </span>
            <span className="flex items-center gap-1">
              <Star size={16} className="fill-yellow-400 text-yellow-400" />
              {course.averageRating ?? "New"}
            </span>
          </div>

          <div className="flex items-center justify-between border-t pt-4">
            <div>
              <p className="text-xs text-gray-500">Instructor</p>
              <p className="font-medium text-gray-800">
                {course.instructor?.name ?? "EduEnroll Instructor"}
              </p>
            </div>
            <p className="text-xl font-extrabold text-blue-700">
              ৳{price.toLocaleString("en-BD")}
            </p>
          </div>
        </div>
      </Link>
    </article>
  );
}
