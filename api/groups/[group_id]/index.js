import { getAuthUser } from "../../_lib/auth.js";
import { handleCors, readBody, send } from "../../_lib/http.js";
import { isGroupAdmin } from "../../_lib/pairing.js";
import { deleteKey, getJson, setJson } from "../../_lib/store.js";

export default async function handler(req, res) {
  if (handleCors(req, res)) return;
  const user = getAuthUser(req);
  if (!user) return send(res, 401, { error: "Unauthorized" });

  const groupId = String(req.query?.group_id || "").trim();
  if (!groupId) return send(res, 400, { error: "group_id is required" });

  const group = await getJson(`group:${groupId}`);
  if (!group) return send(res, 404, { error: "Group not found" });

  if (req.method === "PUT") {
    if (!isGroupAdmin(group, user.sub, true)) {
      return send(res, 403, { error: "Only Admin or Co-Admin can update this group" });
    }
    const data = readBody(req);
    if (!data) return send(res, 400, { error: "Invalid JSON body" });
    const budgetInr = Number.parseInt(data.budget_inr ?? group.budget_inr, 10);
    if (!Number.isFinite(budgetInr) || budgetInr <= 0) {
      return send(res, 400, { error: "budget_inr must be greater than 0" });
    }
    group.group_name = String(data.group_name || group.group_name).trim();
    group.budget_inr = budgetInr;
    await setJson(`group:${groupId}`, group);
    return send(res, 200, {
      message: "Group updated",
      group_name: group.group_name,
      budget_inr: group.budget_inr,
    });
  }

  if (req.method === "DELETE") {
    if (!isGroupAdmin(group, user.sub, false)) {
      return send(res, 403, { error: "Only the Group Admin can delete this group" });
    }
    await deleteKey(`invite:${group.invite_code}`);
    await deleteKey(`group:${groupId}`);
    await deleteKey(`members:${groupId}`);
    await deleteKey(`matches:${groupId}`);
    await deleteKey(`gifts:${groupId}`);
    return send(res, 200, { message: "Group deleted" });
  }

  return send(res, 405, { error: "Method not allowed" });
}
