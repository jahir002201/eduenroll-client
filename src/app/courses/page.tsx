import Navbar from "@/components/layout/Navbar";
import CourseListing from "@/components/courses/CourseListing";
import Footer from "@/components/layout/Footer";

export default function CoursesPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-slate-50">
        <CourseListing />
      </main>
      <Footer />
    </>
  );
}