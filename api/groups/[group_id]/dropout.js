import { getAuthUser } from "../../_lib/auth.js";
import { handleCors, readBody, send } from "../../_lib/http.js";
import { isGroupAdmin, repairPairingAfterDropout } from "../../_lib/pairing.js";
import { getJson, setJson } from "../../_lib/store.js";

export default async function handler(req, res) {
  if (handleCors(req, res)) return;
  if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });

  const user = getAuthUser(req);
  if (!user) return send(res, 401, { error: "Unauthorized" });

  const groupId = String(req.query?.group_id || "").trim();
  const data = readBody(req);
  if (!data) return send(res, 400, { error: "Invalid JSON body" });

  const droppedId = String(data.member_user_id || "").trim();
  if (!droppedId) return send(res, 400, { error: "member_user_id is required" });

  const group = await getJson(`group:${groupId}`);
  if (!group) return send(res, 404, { error: "Group not found" });
  if (!isGroupAdmin(group, user.sub, true)) {
    return send(res, 403, { error: "Only Admin or Co-Admin can handle a dropout" });
  }
  if (droppedId === group.admin_user_id) {
    return send(res, 400, { error: "The primary Group Admin cannot drop out directly" });
  }

  const members = (await getJson(`members:${groupId}`)) || {};
  if (!members[droppedId]) return send(res, 404, { error: "Member not found in group" });

  const matches = await getJson(`matches:${groupId}`);
  if (!matches) {
    delete members[droppedId];
    await setJson(`members:${groupId}`, members);
    return send(res, 200, {
      message: "Member removed before draw.",
      strategy: "PRE_DRAW_REMOVAL",
      reassigned_count: 0,
      unchanged_count: Object.keys(members).length,
      remaining_members: Object.keys(members).length,
    });
  }

  const currentPairing = {};
  for (const [giver, info] of Object.entries(matches)) {
    currentPairing[giver] = info.receiver_id;
  }
  const exclusions = {};
  for (const [id, info] of Object.entries(members)) {
    exclusions[id] = info.exclude_user_ids || [];
  }

  const { pairing, strategy, changed } = repairPairingAfterDropout(
    currentPairing,
    droppedId,
    exclusions
  );
  if (!pairing) {
    return send(res, 409, {
      error: "No valid pairing remains after this dropout (need at least 3 compatible members).",
    });
  }

  delete members[droppedId];
  delete matches[droppedId];
  const now = new Date().toISOString();
  for (const giver of changed) {
    const receiver = pairing[giver];
    matches[giver] = {
      receiver_id: receiver,
      receiver_name: members[receiver]?.name || "Member",
      updated_at: now,
      reassigned_due_to_dropout: true,
    };
  }
  await setJson(`members:${groupId}`, members);
  await setJson(`matches:${groupId}`, matches);

  // Never reveal any assignments!
  return send(res, 200, {
    message: "Dropout handled safely without revealing any matches.",
    strategy,
    reassigned_count: changed.length,
    unchanged_count: Object.keys(pairing).length - changed.length,
    remaining_members: Object.keys(pairing).length,
  });
}
