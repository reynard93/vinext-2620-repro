"use client";

import Link from "next/link";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

export default function NewsPage() {
  return (
    <main>
      <Navigation />
      <h1>news</h1>
      <p><Link href="/">home</Link></p>
      <Footer />
    </main>
  );
}
