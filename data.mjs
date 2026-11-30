// GET /api/data — the page's settings and looks, never cached.
import { readShop, json } from "../lib/shop.mjs";

export default async () => {
  try {
    return json(await readShop());
  } catch (e) {
    return json({ error: "Couldn't load the page data." }, 500);
  }
};

export const config = { path: "/api/data" };
