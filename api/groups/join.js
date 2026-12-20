import { getAuthUser } from "../_lib/auth.js";
import { handleCors, readBody, send } from "../_lib/http.js";
import { getJson, setJson } from "../_lib/store.js";

export default async function handler(req, res) {
  if (handleCors(req, res)) return;
  if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });

  const user = getAuthUser(req);
  if (!user) return send(res, 401, { error: "Unauthorized" });

  const data = readBody(req);
  if (!data) return send(res, 400, { error: "Invalid JSON body" });

  const inviteCode = String(data.invite_code || "").trim().toUpperCase();
  const name = String(data.name || user.name || "Member").trim();
  if (!inviteCode || !name) {
    return send(res, 400, { error: "invite_code and name are required" });
  }

  const groupId = await getJson(`invite:${inviteCode}`);
  if (!groupId) return send(res, 404, { error: "Invalid invite code" });

  const group = await getJson(`group:${groupId}`);
  if (!group) return send(res, 404, { error: "Group not found" });

  const members = (await getJson(`members:${groupId}`)) || {};
  if (members[user.sub]) {
    return send(res, 200, {
      group_id: group.group_id,
      group_name: group.group_name,
      budget_inr: group.budget_inr,
      exchange_date: group.exchange_date,
      invite_code: inviteCode,
      status: group.status,
      message: "Already a member of this group.",
    });
  }

  members[user.sub] = {
    user_id: user.sub,
    name,
    role: "MEMBER",
    interests: Array.isArray(data.interests) ? data.interests : [],
    exclude_user_ids: Array.isArray(data.exclude_user_ids) ? data.exclude_user_ids : [],
    wishlist_note: "",
    wishlist: null,
    joined_at: new Date().toISOString(),
  };
  await setJson(`members:${groupId}`, members);

  return send(res, 200, {
    group_id: group.group_id,
    group_name: group.group_name,
    budget_inr: group.budget_inr,
    exchange_date: group.exchange_date,
    invite_code: inviteCode,
    status: group.status,
    message: `${name} joined!`,
  });
}
