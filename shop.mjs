// Shared helpers for the shop page functions: storage, password check, and input cleaning.
import { getStore } from "@netlify/blobs";
import { createHash, timingSafeEqual, randomUUID } from "node:crypto";

export const THEMES = ["burgundy", "black", "navy", "sage", "mocha", "plum"];

export const dataStore = () => getStore({ name: "shop", consistency: "strong" });
export const imageStore = () => getStore({ name: "shop-images", consistency: "strong" });

export const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });

export async function readShop() {
  const d = await dataStore().get("shop", { type: "json" });
  return {
    settings: d && d.settings && typeof d.settings === "object" ? d.settings : {},
    looks: d && Array.isArray(d.looks) ? d.looks : [],
  };
}

export async function writeShop(shop) {
  await dataStore().setJSON("shop", shop);
}

const password = () => {
  const fromNetlify = globalThis.Netlify && Netlify.env && Netlify.env.get ? Netlify.env.get("ADMIN_PASSWORD") : undefined;
  return String(fromNetlify ?? process.env.ADMIN_PASSWORD ?? "");
};
export const hasPassword = () => password().length > 0;

const sha = (s) => createHash("sha256").update(String(s)).digest();
export function authed(req) {
  const pw = password();
  if (!pw) return false;
  const h = req.headers.get("authorization") || "";
  const given = h.startsWith("Bearer ") ? h.slice(7) : "";
  return timingSafeEqual(sha(given), sha(pw));
}

const str = (v, n) => (typeof v === "string" ? v.trim().slice(0, n) : "");
const httpsUrl = (v) => {
  const s = str(v, 2000);
  return /^https:\/\/\S+$/i.test(s) ? s : "";
};
export const isId = (v) => typeof v === "string" && /^[a-z0-9-]{8,64}$/.test(v);
export const newId = () => randomUUID();

export function cleanSettings(s = {}) {
  return {
    name: str(s.name, 60) || "My Finds",
    tagline: str(s.tagline, 160),
    store: httpsUrl(s.store),
    cover: isId(s.cover) ? s.cover : "",
    theme: THEMES.includes(s.theme) ? s.theme : "burgundy",
    disc: str(s.disc, 200),
  };
}

export function cleanLook(l = {}) {
  const id = typeof l.id === "string" && /^[\w-]{1,64}$/.test(l.id) ? l.id : "l-" + randomUUID().slice(0, 13);
  const images = (Array.isArray(l.images) ? l.images : []).filter(isId).slice(0, 10);
  const items = (Array.isArray(l.items) ? l.items : [])
    .slice(0, 30)
    .map((i) => ({
      name: str(i && i.name, 120),
      url: httpsUrl(i && i.url),
      note: str(i && i.note, 140),
      img: isId(i && i.img) ? i.img : "",
    }))
    .filter((i) => i.name && i.url);
  const createdAt = Number.isFinite(l.createdAt) ? l.createdAt : Date.now();
  return { id, title: str(l.title, 100), category: str(l.category, 40), images, items, createdAt, updatedAt: Date.now() };
}

export const imagesIn = (look) => [...(look.images || []), ...(look.items || []).map((i) => i.img)].filter(Boolean);
