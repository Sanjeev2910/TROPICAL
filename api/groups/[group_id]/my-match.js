import { getAuthUser } from "../../_lib/auth.js";
import { handleCors, send } from "../../_lib/http.js";
import { getJson } from "../../_lib/store.js";

export default async function handler(req, res) {
  if (handleCors(req, res)) return;
  if (req.method !== "GET") return send(res, 405, { error: "Method not allowed" });

  const user = getAuthUser(req);
  if (!user) return send(res, 401, { error: "Unauthorized" });

  const groupId = String(req.query?.group_id || "").trim();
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
