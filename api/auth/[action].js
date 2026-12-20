import crypto from "node:crypto";
import { hashPassword, signToken, verifyPassword } from "../_lib/auth.js";
import { handleCors, readBody, send } from "../_lib/http.js";
import { getJson, setJson } from "../_lib/store.js";

export default async function handler(req, res) {
  if (handleCors(req, res)) return;
  if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });

  const action = String(req.query?.action || "").trim().toLowerCase();
  const data = readBody(req);
  if (!data) return send(res, 400, { error: "Invalid JSON body" });

  if (action === "register") {
    const name = String(data.name || "").trim();
    const email = String(data.email || "").trim().toLowerCase();
    const password = String(data.password || "");

    if (!name || !email || !email.includes("@")) {
      return send(res, 400, { error: "Valid name and email are required" });
    }
    if (password.length < 6) {
      return send(res, 400, { error: "Password must be at least 6 characters" });
    }

    const userKey = `user:${email}`;
    const existing = await getJson(userKey);
    if (existing) {
      return send(res, 409, { error: "An account with this email already exists" });
    }

    const user = {
      id: crypto.randomUUID(),
      name,
      email,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };
    await setJson(userKey, user);

    const token = signToken({ sub: user.id, email: user.email, name: user.name });
    return send(res, 201, {
      user: { id: user.id, name: user.name, email: user.email },
      idToken: token,
    });
  }

  if (action === "login") {
    const email = String(data.email || "").trim().toLowerCase();
    const password = String(data.password || "");
    if (!email || !password) {
      return send(res, 400, { error: "Email and password are required" });
    }

    const user = await getJson(`user:${email}`);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return send(res, 401, { error: "Invalid email or password" });
    }

    const token = signToken({ sub: user.id, email: user.email, name: user.name });
    return send(res, 200, {
      user: { id: user.id, name: user.name, email: user.email },
      idToken: token,
    });
  }

  return send(res, 404, { error: "Unknown auth action" });
}
