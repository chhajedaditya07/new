import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { CartLink } from "../components/cart.tsx";
import { shop } from "../lib/shop.ts";
import "./globals.css";

export const metadata: Metadata = { title: shop.name, description: shop.tagline };
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>
        <header>
          <Link href="/" className="brand">{shop.name}</Link>
          <CartLink />
        </header>
        <main>{children}</main>
        <footer>{shop.name} · {shop.tagline}</footer>
      </body>
    </html>
  );
}
