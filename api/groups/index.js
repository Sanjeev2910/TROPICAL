import crypto from "node:crypto";
import { getAuthUser } from "../_lib/auth.js";
import { handleCors, readBody, send } from "../_lib/http.js";
import { generateInviteCode } from "../_lib/pairing.js";
import { getJson, setJson } from "../_lib/store.js";

export default async function handler(req, res) {
  if (handleCors(req, res)) return;
  if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });

  const user = getAuthUser(req);
  if (!user) return send(res, 401, { error: "Unauthorized" });

  const data = readBody(req);
  if (!data) return send(res, 400, { error: "Invalid JSON body" });

  const groupName = String(data.group_name || "").trim();
  const visibility = String(data.visibility || "PRIVATE").toUpperCase();
  const exchangeDate = String(data.exchange_date || "2026-12-24").trim();
  const budgetInr = Number.parseInt(data.budget_inr ?? 500, 10);

  if (!groupName) return send(res, 400, { error: "group_name is required" });
  if (!["PRIVATE", "PUBLIC"].includes(visibility)) {
    return send(res, 400, { error: "visibility must be PRIVATE or PUBLIC" });
  }
  if (!Number.isFinite(budgetInr) || budgetInr <= 0) {
    return send(res, 400, { error: "budget_inr must be greater than 0" });
  }

  let inviteCode = generateInviteCode();
  for (let i = 0; i < 5; i++) {
    const taken = await getJson(`invite:${inviteCode}`);
    if (!taken) break;
    inviteCode = generateInviteCode();
  }

  const groupId = crypto.randomUUID().slice(0, 8);
  const now = new Date().toISOString();
  const adminName = String(data.admin_name || user.name || "Host").trim();

  const group = {
    group_id: groupId,
    group_name: groupName,
    visibility,
    invite_code: inviteCode,
    budget_inr: budgetInr,
    exchange_date: exchangeDate,
    admin_user_id: user.sub,
    co_admin_ids: [],
    status: "OPEN",
    created_at: now,
  };

  const members = {
    [user.sub]: {
      user_id: user.sub,
      name: adminName,
      role: "ADMIN",
      interests: Array.isArray(data.interests) ? data.interests : [],
      exclude_user_ids: [],
      wishlist_note: "",
      wishlist: null,
      joined_at: now,
    },
  };

  await setJson(`group:${groupId}`, group);
  await setJson(`members:${groupId}`, members);
  await setJson(`invite:${inviteCode}`, groupId);

  return send(res, 201, {
    group_id: groupId,
    invite_code: inviteCode,
    group_name: groupName,
    visibility,
    budget_inr: budgetInr,
    exchange_date: exchangeDate,
    role: "ADMIN",
  });
}
