import { join } from "node:path";
import { openStore } from "./orders.ts";

let store: ReturnType<typeof openStore> | undefined;
export const orderStore = () => (store ??= openStore(join(process.cwd(), "data", "shop.db")));
