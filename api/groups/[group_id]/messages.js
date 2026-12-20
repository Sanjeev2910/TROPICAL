import { getAuthUser } from "../../_lib/auth.js";
import { handleCors, readBody, send } from "../../_lib/http.js";
import { getJson, setJson } from "../../_lib/store.js";

export default async function handler(req, res) {
  if (handleCors(req, res)) return;

  const user = getAuthUser(req);
  if (!user) return send(res, 401, { error: "Unauthorized" });

  const groupId = String(req.query?.group_id || "").trim();
  const members = (await getJson(`members:${groupId}`)) || {};
  if (!members[user.sub]) {
    return send(res, 403, { error: "You are not a member of this group" });
  }

  if (req.method === "GET") {
    const threadId = String(req.query?.thread_id || "general").trim();
    const list = (await getJson(`chat:${groupId}:${threadId}`)) || [];
    return send(res, 200, { messages: list });
  }

  if (req.method === "POST") {
    const data = readBody(req);
    if (!data) return send(res, 400, { error: "Invalid JSON body" });
    const threadId = String(data.thread_id || "general").trim();
    const text = String(data.text || "").trim();
    if (!text) return send(res, 400, { error: "text is required" });

    const key = `chat:${groupId}:${threadId}`;
    const list = (await getJson(key)) || [];
    const now = new Date().toISOString();
    list.push({
      text,
      sender_role: String(data.sender_role || "SANTA").toUpperCase(),
      created_at: now,
    });
    await setJson(key, list.slice(-200));
    return send(res, 201, { message: "Sent", created_at: now });
  }

  return send(res, 405, { error: "Method not allowed" });
}
