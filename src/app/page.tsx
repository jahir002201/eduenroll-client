import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import DateYear from "@/components/DateYear";
import CourseListing from "@/components/courses/CourseListing";

export default function HomePage() {
  return (
    <>
      <Navbar />

      <main>
        <CourseListing />
      </main>

      <footer className="bg-slate-950 px-6 py-8 text-center text-sm text-slate-400">
        © <DateYear /> EduEnroll. All rights reserved.
      </footer>
    </>
  );
}