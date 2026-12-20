import { getAuthUser } from "../../_lib/auth.js";
import { handleCors, readBody, send } from "../../_lib/http.js";
import { getJson, setJson } from "../../_lib/store.js";

const VALID_STATUSES = ["DECIDING", "BOUGHT", "WRAPPED", "DELIVERED"];

export default async function handler(req, res) {
  if (handleCors(req, res)) return;
  if (req.method !== "PUT") return send(res, 405, { error: "Method not allowed" });

  const user = getAuthUser(req);
  if (!user) return send(res, 401, { error: "Unauthorized" });

  const groupId = String(req.query?.group_id || "").trim();
  const data = readBody(req);
  if (!data) return send(res, 400, { error: "Invalid JSON body" });

  const status = String(data.status || "DECIDING").trim().toUpperCase();
  if (!VALID_STATUSES.includes(status)) {
    return send(res, 400, { error: `status must be one of ${VALID_STATUSES.join(", ")}` });
  }

  const members = (await getJson(`members:${groupId}`)) || {};
  if (!members[user.sub]) {
    return send(res, 403, { error: "You are not a member of this group" });
  }

  const gifts = (await getJson(`gifts:${groupId}`)) || {};
  const now = new Date().toISOString();
  gifts[user.sub] = { user_id: user.sub, status, updated_at: now };
  await setJson(`gifts:${groupId}`, gifts);

  return send(res, 200, { message: "Gift status updated", status, updated_at: now });
}
