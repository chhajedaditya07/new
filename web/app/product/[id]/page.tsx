import { notFound } from "next/navigation";
import { AddToCart } from "../../../components/cart.tsx";
import { Swatch } from "../../../components/swatch.tsx";
import { findProduct, rupees } from "../../../lib/products.ts";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const product = findProduct((await params).id);
  if (!product) notFound();
  return (
    <div className="two">
      <Swatch product={product} />
      <div>
        <p className="muted">{product.category}</p>
        <h1>{product.name}</h1>
        <p className="price">{rupees(product.price)}</p>
        <p>{product.description}</p>
        <AddToCart productId={product.id} />
      </div>
    </div>
  );
}
