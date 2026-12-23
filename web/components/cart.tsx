"use client";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";

export type CartItem = { productId: string; quantity: number };
const KEY = "cart";
const EMPTY: CartItem[] = [];
let cacheRaw: string | null = null;
let cache: CartItem[] = EMPTY;

function read(): CartItem[] {
  const raw = localStorage.getItem(KEY);
  if (raw !== cacheRaw) {
    cacheRaw = raw;
    try {
      const parsed = JSON.parse(raw ?? "[]");
      cache = Array.isArray(parsed) ? parsed : EMPTY;
    } catch {
      cache = EMPTY;
    }
  }
  return cache;
}

function subscribe(onChange: () => void) {
  addEventListener("storage", onChange);
  addEventListener("cart", onChange);
  return () => {
    removeEventListener("storage", onChange);
    removeEventListener("cart", onChange);
  };
}

export const useCart = () => useSyncExternalStore(subscribe, read, () => EMPTY);

export function setQuantity(productId: string, quantity: number) {
  const items = read();
  const next = quantity < 1
    ? items.filter((i) => i.productId !== productId)
    : items.some((i) => i.productId === productId)
      ? items.map((i) => (i.productId === productId ? { productId, quantity: Math.min(quantity, 20) } : i))
      : [...items, { productId, quantity }];
  localStorage.setItem(KEY, JSON.stringify(next));
  dispatchEvent(new Event("cart"));
}

export function clearCart() {
  localStorage.removeItem(KEY);
  dispatchEvent(new Event("cart"));
}

export function CartLink() {
  const count = useCart().reduce((sum, i) => sum + i.quantity, 0);
  return <Link href="/cart" className="cart-link">Cart ({count})</Link>;
}

export function AddToCart({ productId }: { productId: string }) {
  const quantity = useCart().find((i) => i.productId === productId)?.quantity ?? 0;
  const [added, setAdded] = useState(false);
  return (
    <div>
      <button className="button" onClick={() => { setQuantity(productId, quantity + 1); setAdded(true); }}>
        Add to cart
      </button>
      <p role="status" className="muted">
        {added && <>Added. You have {quantity} in your cart. <Link href="/cart">View cart</Link></>}
      </p>
    </div>
  );
}
