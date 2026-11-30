// POST /api/save — owner-only changes: page settings, add or edit a look, delete a look.
import { purgeCache } from "@netlify/functions";
import { authed, json, readShop, writeShop, cleanLook, cleanSettings, imageStore, imagesIn } from "../lib/shop.mjs";

export default async (req) => {
  if (req.method !== "POST") return json({ error: "Use POST." }, 405);
  if (!authed(req)) return json({ error: "Log in again to save." }, 401);

  let body;
  try {
    body = await req.json();
  } catch (e) {
    return json({ error: "That request didn't make sense." }, 400);
  }

  const shop = await readShop();

  if (body.action === "settings") {
    shop.settings = cleanSettings(body.settings);
  } else if (body.action === "look") {
    const look = cleanLook(body.look);
    if (!look.images.length) return json({ error: "Add a photo of the look first." }, 400);
    if (!look.items.length) return json({ error: "Add at least one item with a link." }, 400);
    const i = shop.looks.findIndex((l) => l.id === look.id);
    if (i >= 0) {
      look.createdAt = shop.looks[i].createdAt || look.createdAt;
      shop.looks[i] = look;
    } else {
      if (shop.looks.length >= 500) return json({ error: "This page is full at 500 looks. Delete a few first." }, 400);
      shop.looks.push(look);
    }
  } else if (body.action === "delete") {
    const gone = shop.looks.find((l) => l.id === body.id);
    shop.looks = shop.looks.filter((l) => l.id !== body.id);
    if (gone) {
      const stillUsed = new Set([shop.settings.cover, ...shop.looks.flatMap(imagesIn)]);
      const store = imageStore();
      await Promise.all(imagesIn(gone).filter((id) => !stillUsed.has(id)).map((id) => store.delete(id).catch(() => {})));
    }
  } else {
    return json({ error: "Unknown action." }, 400);
  }

  await writeShop(shop);
  try {
    await purgeCache();
  } catch (e) {
    // The public page also refreshes on its own within about five minutes.
  }
  return json(shop);
};

export const config = { path: "/api/save" };
