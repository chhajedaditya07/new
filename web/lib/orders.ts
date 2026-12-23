import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { normalizeMobile } from "./phone.ts";
import { findProduct } from "./products.ts";

export type OrderLine = { productId: string; name: string; price: number; quantity: number };
export type Order = {
  id: string;
  createdAt: string;
  name: string;
  mobile: string;
  address: string;
  city: string;
  pincode: string;
  lines: OrderLine[];
  total: number;
};

export class OrderError extends Error {}

export function openStore(path: string) {
  if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec("CREATE TABLE IF NOT EXISTS orders (seq INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT UNIQUE NOT NULL, body TEXT NOT NULL)");

  return {
    /** Validates untrusted checkout input. Prices always come from the catalogue, never from the browser. */
    create(input: unknown): Order {
      const data = (input ?? {}) as Record<string, unknown>;
      const text = (key: string, label: string, max: number) => {
        const value = typeof data[key] === "string" ? (data[key] as string).trim() : "";
        if (!value) throw new OrderError(`Enter your ${label}.`);
        if (value.length > max) throw new OrderError(`The ${label} is too long.`);
        return value;
      };

      const name = text("name", "name", 100);
      const mobile = normalizeMobile(text("mobile", "mobile number", 20));
      if (!mobile) throw new OrderError("Enter a valid 10-digit mobile number.");
      const address = text("address", "address", 300);
      const city = text("city", "city", 80);
      const pincode = text("pincode", "PIN code", 6);
      if (!/^[1-9]\d{5}$/.test(pincode)) throw new OrderError("Enter a valid 6-digit PIN code.");

      const items = Array.isArray(data.items) ? data.items : [];
      if (items.length === 0) throw new OrderError("Your cart is empty.");
      if (items.length > 50) throw new OrderError("Too many items in one order.");
      const lines = items.map((item): OrderLine => {
        const product = findProduct(String(item?.productId));
        const quantity = Number(item?.quantity);
        if (!product) throw new OrderError("A product in your cart is no longer available.");
        if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) throw new OrderError("Quantity must be from 1 to 20.");
        return { productId: product.id, name: product.name, price: product.price, quantity };
      });

      const order: Order = {
        id: randomUUID(),
        createdAt: new Date().toISOString(),
        name, mobile, address, city, pincode, lines,
        total: lines.reduce((sum, l) => sum + l.price * l.quantity, 0),
      };
      db.prepare("INSERT INTO orders (id, body) VALUES (?, ?)").run(order.id, JSON.stringify(order));
      return order;
    },

    get(id: string): Order | null {
      const row = db.prepare("SELECT body FROM orders WHERE id = ?").get(id);
      return row ? JSON.parse(row.body as string) : null;
    },

    /** Orders after a cursor, oldest first, so Zarivo can resume where it stopped. */
    since(cursor: number, limit = 100) {
      const rows = db.prepare("SELECT seq, body FROM orders WHERE seq > ? ORDER BY seq LIMIT ?").all(cursor, limit);
      return {
        orders: rows.map((r) => JSON.parse(r.body as string) as Order),
        cursor: rows.length ? Number(rows[rows.length - 1].seq) : cursor,
      };
    },
  };
}
