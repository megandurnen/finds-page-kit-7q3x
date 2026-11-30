// GET / — serves the shop page with the owner's name, intro and cover photo filled into the
// link preview tags, and the page data built in so it shows instantly.
import { readShop } from "../lib/shop.mjs";

const attr = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export default async (req) => {
  const origin = new URL(req.url).origin;
  let html;
  try {
    const res = await fetch(origin + "/shop.html");
    if (!res.ok) throw new Error("shop.html " + res.status);
    html = await res.text();
  } catch (e) {
    return Response.redirect(origin + "/shop.html", 302);
  }

  let shop = { settings: {}, looks: [] };
  try {
    shop = await readShop();
  } catch (e) {
    // Fall back to an empty page; the page script fetches /api/data on its own.
  }

  const s = shop.settings || {};
  const name = s.name || "My Finds";
  const desc = s.tagline || "Everything I'm loving right now, all linked. Tap a photo to shop what's in it.";
  const newest = [...shop.looks].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))[0];
  const pic = s.cover || (newest && newest.images && newest.images[0]) || "";
  const img = pic ? `${origin}/img/${encodeURIComponent(pic)}` : "";

  const tags = [
    `<meta name="description" content="${attr(desc)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:title" content="${attr(name)}">`,
    `<meta property="og:description" content="${attr(desc)}">`,
    `<meta property="og:url" content="${attr(origin + "/")}">`,
    img ? `<meta property="og:image" content="${attr(img)}">` : "",
    `<meta name="twitter:card" content="${img ? "summary_large_image" : "summary"}">`,
  ].join("");
  const data = JSON.stringify(shop).replace(/</g, "\\u003c");

  html = html
    .replace(/<title>[^<]*<\/title>/, `<title>${attr(name)}</title>`)
    .replace("<!--HEAD-->", tags)
    .replace("<!--DATA-->", `<script>window.__SHOP__=${data};</script>`);

  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
      "Netlify-CDN-Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
};

export const config = { path: "/" };
