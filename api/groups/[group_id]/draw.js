import { getAuthUser } from "../../_lib/auth.js";
import { handleCors, send } from "../../_lib/http.js";
import { isGroupAdmin, solvePairing } from "../../_lib/pairing.js";
import { getJson, setJson } from "../../_lib/store.js";

export default async function handler(req, res) {
  if (handleCors(req, res)) return;
  if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });

  const user = getAuthUser(req);
  if (!user) return send(res, 401, { error: "Unauthorized" });

  const groupId = String(req.query?.group_id || "").trim();
  const group = await getJson(`group:${groupId}`);
  if (!group) return send(res, 404, { error: "Group not found" });
  if (!isGroupAdmin(group, user.sub, true)) {
    return send(res, 403, { error: "Only Admin or Co-Admin can run the draw" });
  }

  const members = (await getJson(`members:${groupId}`)) || {};
  const memberIds = Object.keys(members);
  const exclusions = {};
  for (const id of memberIds) {
    exclusions[id] = members[id].exclude_user_ids || [];
  }

  const pairing = solvePairing(memberIds, exclusions);
  if (!pairing) {
    return send(res, 409, { error: "No valid pairing found. Check exclusions." });
  }

  const now = new Date().toISOString();
  const matches = {};
  for (const [giver, receiver] of Object.entries(pairing)) {
    matches[giver] = {
      receiver_id: receiver,
      receiver_name: members[receiver]?.name || "Member",
      created_at: now,
    };
  }
  await setJson(`matches:${groupId}`, matches);
  group.status = "DRAWN";
  await setJson(`group:${groupId}`, group);

  return send(res, 200, { message: "Draw complete!", count: memberIds.length });
}
