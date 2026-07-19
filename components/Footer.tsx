"use client";

import Link from "next/link";

export default function Footer() {
  return (
    <footer>
      <Link href="/">home</Link> <Link href="/news">news</Link>
    </footer>
  );
}
