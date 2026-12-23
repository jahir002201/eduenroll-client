import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import DateYear from "@/components/DateYear";

export default function HomePage() {
  return (
    <>
      <Navbar />

      <main>
        <section className="bg-gradient-to-br from-blue-950 via-blue-800 to-indigo-700 px-6 py-28 text-white">
          <div className="mx-auto max-w-7xl">
            <p className="mb-5 font-semibold uppercase tracking-widest text-blue-200">
              Learn. Grow. Succeed.
            </p>

            <h1 className="max-w-3xl text-4xl font-extrabold leading-tight md:text-6xl">
              Build Your Future With Expert-Led Online Courses
            </h1>

            <p className="mt-6 max-w-2xl text-lg text-blue-100">
              Discover quality courses, learn practical skills and take the
              next step in your career with EduEnroll.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/courses"
                className="rounded-lg bg-white px-7 py-3 font-bold text-blue-800 hover:bg-blue-50"
              >
                Explore Courses
              </Link>

              <Link
                href="/register"
                className="rounded-lg border border-white px-7 py-3 font-bold hover:bg-white/10"
              >
                Join for Free
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-20">
          <h2 className="text-center text-3xl font-bold text-slate-900">
            Why Choose EduEnroll?
          </h2>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              {
                title: "Expert Instructors",
                description: "Learn from instructors with practical experience.",
              },
              {
                title: "Flexible Learning",
                description: "Learn at your own pace from anywhere.",
              },
              {
                title: "Track Your Progress",
                description: "Manage your enrollments and learning journey.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 p-8 shadow-sm"
              >
                <h3 className="text-xl font-bold">{item.title}</h3>
                <p className="mt-3 leading-7 text-slate-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="bg-slate-950 px-6 py-8 text-center text-sm text-slate-400">
        © <DateYear /> EduEnroll. All rights reserved.
      </footer>
    </>
  );
}