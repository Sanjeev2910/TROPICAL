import { signToken, verifyPassword } from "../_lib/auth.js";
import { handleCors, readBody, send } from "../_lib/http.js";
import { getJson } from "../_lib/store.js";

export default async function handler(req, res) {
  if (handleCors(req, res)) return;
  if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });

  const data = readBody(req);
  if (!data) return send(res, 400, { error: "Invalid JSON body" });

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
