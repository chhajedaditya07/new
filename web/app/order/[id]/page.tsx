import { notFound } from "next/navigation";
import { rupees } from "../../../lib/products.ts";
import { orderStore } from "../../../lib/store.ts";

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const order = orderStore().get((await params).id);
  if (!order) notFound();
  // Only the items and total are shown: no personal details on a shareable link.
  return (
    <>
      <h1>Thank you, your order is placed</h1>
      <p className="muted">Order {order.id.slice(0, 8).toUpperCase()} · Cash on delivery</p>
      <ul className="lines">
        {order.lines.map((l) => (
          <li key={l.productId}><span>{l.name} × {l.quantity}</span><span>{rupees(l.price * l.quantity)}</span></li>
        ))}
      </ul>
      <p className="price">Total {rupees(order.total)}</p>
    </>
  );
}
