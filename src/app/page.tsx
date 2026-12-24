import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import CourseListing from "@/components/courses/CourseListing";
import Footer from "@/components/layout/Footer";

export default function HomePage() {
  return (
    <>
      <Navbar />

      <main>
        <CourseListing />
      </main>
      <Footer />     
    </>
  );
}