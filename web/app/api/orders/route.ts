import { createHash, timingSafeEqual } from "node:crypto";
import { OrderError } from "../../../lib/orders.ts";
import { orderStore } from "../../../lib/store.ts";

export async function POST(request: Request) {
  const input = await request.json().catch(() => null);
  try {
    const order = orderStore().create(input);
    return Response.json({ id: order.id }, { status: 201 });
  } catch (error) {
    if (error instanceof OrderError) return Response.json({ error: error.message }, { status: 400 });
    throw error;
  }
}

const digest = (value: string) => createHash("sha256").update(value).digest();

/** For Zarivo only: GET /api/orders?after=<cursor> with "Authorization: Bearer <SYNC_API_KEY>". */
export function GET(request: Request) {
  const key = process.env.SYNC_API_KEY;
  const given = request.headers.get("authorization") ?? "";
  if (!key || !timingSafeEqual(digest(given), digest(`Bearer ${key}`))) {
    return Response.json({ error: "Not allowed." }, { status: 401 });
  }
  const after = Number(new URL(request.url).searchParams.get("after") ?? 0);
  if (!Number.isSafeInteger(after) || after < 0) return Response.json({ error: "Bad cursor." }, { status: 400 });
  return Response.json(orderStore().since(after));
}
