import { Suspense } from "react";
import CourseDetails from "@/components/courses/CourseDetails";

export default function CourseDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          Loading course details...
        </div>
      }
    >
      <CourseDetails />
    </Suspense>
  );
}
