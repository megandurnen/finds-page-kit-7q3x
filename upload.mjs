// POST /api/upload — owner-only photo upload. The page shrinks photos before sending them.
import { authed, json, imageStore, newId } from "../lib/shop.mjs";

const TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX = 5 * 1024 * 1024;

export default async (req) => {
  if (req.method !== "POST") return json({ error: "Use POST." }, 405);
  if (!authed(req)) return json({ error: "Log in again to upload." }, 401);
  const type = (req.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  if (!TYPES.includes(type)) return json({ error: "Use a JPG, PNG, WebP or GIF photo." }, 415);
  const buf = await req.arrayBuffer();
  if (!buf.byteLength) return json({ error: "That file was empty." }, 400);
  if (buf.byteLength > MAX) return json({ error: "That photo is too big. Try a smaller one." }, 413);
  const id = newId();
  await imageStore().set(id, buf, { metadata: { type } });
  return json({ id });
};

export const config = { path: "/api/upload" };
