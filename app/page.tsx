"use client";

import dynamic from "next/dynamic";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

const Pets = dynamic(() => import("@/components/sections/Pets"));

export default function Home() {
  return (
    <main>
      <Navigation />
      <h1>home</h1>
      <Pets />
      <Footer />
    </main>
  );
}
