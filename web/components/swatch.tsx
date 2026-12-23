import type { Product } from "../lib/products.ts";

/** Placeholder until real product photos are added. */
export function Swatch({ product }: { product: Product }) {
  return <div className="swatch" style={{ backgroundColor: product.colour }} aria-hidden="true" />;
}
