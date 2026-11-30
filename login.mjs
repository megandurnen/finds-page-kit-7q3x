// POST /api/login — checks the owner password (sent as a Bearer token).
import { authed, hasPassword, json } from "../lib/shop.mjs";

export default async (req) => {
  if (req.method !== "POST") return json({ error: "Use POST." }, 405);
  if (!hasPassword()) return json({ error: "No password is set yet. Add ADMIN_PASSWORD in your Netlify site settings, then redeploy." }, 503);
  return authed(req) ? json({ ok: true }) : json({ error: "That password didn't work." }, 401);
};

export const config = { path: "/api/login" };
