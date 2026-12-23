import assert from "node:assert/strict";
import { test } from "node:test";
import { OrderError, openStore } from "../lib/orders.ts";
import { normalizeMobile } from "../lib/phone.ts";

const valid = {
  name: "Asha", mobile: "98765 43210", address: "12 Market Road", city: "Jaipur", pincode: "302001",
  items: [{ productId: "banarasi-silk", quantity: 2, price: 1 }],
};

test("mobile numbers match Zarivo's format", () => {
  for (const raw of ["98765 43210", "09876543210", "+91-98765-43210", "919876543210"]) {
    assert.equal(normalizeMobile(raw), "+919876543210");
  }
  assert.equal(normalizeMobile("12345"), null);
});

test("prices come from the catalogue, not the browser", () => {
  assert.equal(openStore(":memory:").create(valid).total, 899800);
});

test("bad orders are rejected and not saved", () => {
  const store = openStore(":memory:");
  for (const bad of [
    null,
    { ...valid, items: [] },
    { ...valid, items: [null] },
    { ...valid, items: [{ productId: "nope", quantity: 1 }] },
    { ...valid, items: [{ productId: "anarkali", quantity: 0.5 }] },
    { ...valid, mobile: "123" },
    { ...valid, pincode: "000000" },
  ]) assert.throws(() => store.create(bad), OrderError);
  assert.equal(store.since(0).orders.length, 0);
});

test("sync cursor returns each order once", () => {
  const store = openStore(":memory:");
  const first = store.create(valid);
  const page = store.since(0);
  assert.deepEqual(page.orders.map((o) => o.id), [first.id]);
  assert.equal(store.since(page.cursor).orders.length, 0);
  const second = store.create(valid);
  assert.deepEqual(store.since(page.cursor).orders.map((o) => o.id), [second.id]);
});
