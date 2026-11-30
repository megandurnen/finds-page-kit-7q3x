// GET /img/:id — serves an uploaded photo. Ids never change, so photos cache for a year.
import { imageStore, isId } from "../lib/shop.mjs";

export default async (req, context) => {
  const id = context && context.params ? context.params.id : "";
  if (!isId(id)) return new Response("Not found", { status: 404 });
  const found = await imageStore().getWithMetadata(id, { type: "arrayBuffer" });
  if (!found) return new Response("Not found", { status: 404 });
  const forever = "public, max-age=31536000, immutable";
  return new Response(found.data, {
    headers: {
      "Content-Type": (found.metadata && found.metadata.type) || "image/jpeg",
      "Cache-Control": forever,
      "Netlify-CDN-Cache-Control": forever,
    },
  });
};

export const config = { path: "/img/:id" };
