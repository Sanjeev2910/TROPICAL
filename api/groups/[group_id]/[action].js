import { getAuthUser } from "../../_lib/auth.js";
import { handleCors, readBody, send } from "../../_lib/http.js";
import {
  isGroupAdmin,
  repairPairingAfterDropout,
  solvePairing,
} from "../../_lib/pairing.js";
import { getJson, setJson } from "../../_lib/store.js";

const VALID_GIFT_STATUSES = ["DECIDING", "BOUGHT", "WRAPPED", "DELIVERED"];

export default async function handler(req, res) {
  if (handleCors(req, res)) return;

  const user = getAuthUser(req);
  if (!user) return send(res, 401, { error: "Unauthorized" });

  const groupId = String(req.query?.group_id || "").trim();
  const action = String(req.query?.action || "").trim().toLowerCase();
  if (!groupId || !action) {
    return send(res, 400, { error: "group_id and action are required" });
  }

  // POST /api/groups/{group_id}/draw
  if (action === "draw") {
    if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });
    const group = await getJson(`group:${groupId}`);
    if (!group) return send(res, 404, { error: "Group not found" });
    if (!isGroupAdmin(group, user.sub, true)) {
      return send(res, 403, { error: "Only Admin or Co-Admin can run the draw" });
    }
    const members = (await getJson(`members:${groupId}`)) || {};
    const memberIds = Object.keys(members);
    const exclusions = {};
    for (const id of memberIds) exclusions[id] = members[id].exclude_user_ids || [];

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

  // POST /api/groups/{group_id}/dropout
  if (action === "dropout") {
    if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });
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
    return send(res, 200, {
      message: "Dropout handled safely without revealing any matches.",
      strategy,
      reassigned_count: changed.length,
      unchanged_count: Object.keys(pairing).length - changed.length,
      remaining_members: Object.keys(pairing).length,
    });
  }

  // GET /api/groups/{group_id}/my-match
  if (action === "my-match") {
    if (req.method !== "GET") return send(res, 405, { error: "Method not allowed" });
    const matches = await getJson(`matches:${groupId}`);
    const myMatch = matches?.[user.sub];
    if (!myMatch) return send(res, 404, { error: "Draw not completed yet." });
    const members = (await getJson(`members:${groupId}`)) || {};
    const receiver = members[myMatch.receiver_id] || {};
    return send(res, 200, {
      receiver_name: myMatch.receiver_name,
      interests: receiver.interests || [],
      wishlist_note: receiver.wishlist_note || "",
      wishlist: receiver.wishlist || null,
    });
  }

  // PUT /api/groups/{group_id}/wishlist
  if (action === "wishlist") {
    if (req.method !== "PUT") return send(res, 405, { error: "Method not allowed" });
    const data = readBody(req);
    if (!data) return send(res, 400, { error: "Invalid JSON body" });
    const members = (await getJson(`members:${groupId}`)) || {};
    const member = members[user.sub];
    if (!member) return send(res, 403, { error: "You are not a member of this group" });
    const wishlist = data.wishlist || {};
    member.interests = Array.isArray(data.interests) ? data.interests : member.interests || [];
    member.wishlist_note = String(data.wishlist_note || wishlist.likes || "").trim();
    member.wishlist = wishlist;
    members[user.sub] = member;
    await setJson(`members:${groupId}`, members);
    return send(res, 200, { message: "Wishlist saved" });
  }

  // GET / POST /api/groups/{group_id}/messages
  if (action === "messages") {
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

  // PUT /api/groups/{group_id}/gift-status
  if (action === "gift-status") {
    if (req.method !== "PUT") return send(res, 405, { error: "Method not allowed" });
    const data = readBody(req);
    if (!data) return send(res, 400, { error: "Invalid JSON body" });
    const status = String(data.status || "DECIDING").trim().toUpperCase();
    if (!VALID_GIFT_STATUSES.includes(status)) {
      return send(res, 400, { error: `status must be one of ${VALID_GIFT_STATUSES.join(", ")}` });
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

  return send(res, 404, { error: `Unknown group action: ${action}` });
}
