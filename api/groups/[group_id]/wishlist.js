import { getAuthUser } from "../../_lib/auth.js";
import { handleCors, readBody, send } from "../../_lib/http.js";
import { getJson, setJson } from "../../_lib/store.js";

export default async function handler(req, res) {
  if (handleCors(req, res)) return;
  if (req.method !== "PUT") return send(res, 405, { error: "Method not allowed" });

  const user = getAuthUser(req);
  if (!user) return send(res, 401, { error: "Unauthorized" });

  const groupId = String(req.query?.group_id || "").trim();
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
