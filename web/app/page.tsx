import Link from "next/link";
import { Swatch } from "../components/swatch.tsx";
import { products, rupees } from "../lib/products.ts";
import { shop } from "../lib/shop.ts";

export default async function Home({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const categories = [...new Set(products.map((p) => p.category))];
  const shown = categories.some((c) => c === category) ? products.filter((p) => p.category === category) : products;

  return (
    <>
      <h1>{shop.tagline}</h1>
      <nav className="chips" aria-label="Categories">
        <Link href="/" aria-current={shown === products ? "page" : undefined}>All</Link>
        {categories.map((c) => (
          <Link key={c} href={`/?category=${c}`} aria-current={c === category ? "page" : undefined}>{c}</Link>
        ))}
      </nav>
      <ul className="grid">
        {shown.map((p) => (
          <li key={p.id}>
            <Link href={`/product/${p.id}`}>
              <Swatch product={p} />
              <h2>{p.name}</h2>
              <p>{rupees(p.price)}</p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
