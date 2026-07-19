"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navigation() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav data-scrolled={scrolled}>
      <Link href="/">home{pathname === "/" ? " *" : ""}</Link>{" "}
      <Link href="/news">news{pathname === "/news" ? " *" : ""}</Link>
    </nav>
  );
}
