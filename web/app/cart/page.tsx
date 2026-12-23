"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { clearCart, setQuantity, useCart } from "../../components/cart.tsx";
import { findProduct, rupees } from "../../lib/products.ts";

export default function CartPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const lines = useCart().flatMap((item) => {
    const product = findProduct(item.productId);
    return product ? [{ product, quantity: item.quantity }] : [];
  });
  const total = lines.reduce((sum, l) => sum + l.product.price * l.quantity, 0);

  async function placeOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setError("");
    const body = {
      ...Object.fromEntries(new FormData(event.currentTarget)),
      items: lines.map((l) => ({ productId: l.product.id, quantity: l.quantity })),
    };
    try {
      const response = await fetch("/api/orders", { method: "POST", body: JSON.stringify(body) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      router.push(`/order/${result.id}`);
      clearCart();
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : "Could not place the order. Please try again.");
      setSending(false);
    }
  }

  if (lines.length === 0) {
    return (<><h1>Your cart is empty</h1><p><Link href="/">See our collection</Link></p></>);
  }

  return (
    <div className="two">
      <section>
        <h1>Your cart</h1>
        <ul className="lines">
          {lines.map(({ product, quantity }) => (
            <li key={product.id}>
              <span>{product.name}<br /><span className="muted">{rupees(product.price)}</span></span>
              <span className="stepper">
                <button onClick={() => setQuantity(product.id, quantity - 1)} aria-label={`Remove one ${product.name}`}>−</button>
                {quantity}
                <button onClick={() => setQuantity(product.id, quantity + 1)} aria-label={`Add one ${product.name}`}>+</button>
              </span>
            </li>
          ))}
        </ul>
        <p className="price">Total {rupees(total)}</p>
      </section>
      <form onSubmit={placeOrder}>
        <h2>Delivery details</h2>
        <label>Name<input name="name" autoComplete="name" required maxLength={100} /></label>
        <label>Mobile number<input name="mobile" type="tel" autoComplete="tel" required maxLength={20} /></label>
        <label>Address<textarea name="address" autoComplete="street-address" required maxLength={300} /></label>
        <label>City<input name="city" autoComplete="address-level2" required maxLength={80} /></label>
        <label>PIN code<input name="pincode" inputMode="numeric" autoComplete="postal-code" required pattern="[1-9][0-9]{5}" /></label>
        <p className="muted">Payment: cash on delivery.</p>
        <p role="alert" className="error">{error}</p>
        <button className="button" disabled={sending}>{sending ? "Placing order…" : "Place order"}</button>
      </form>
    </div>
  );
}
