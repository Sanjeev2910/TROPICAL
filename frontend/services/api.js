const API_BASE = import.meta.env.VITE_API_URL || "";

async function request(path, options = {}) {
  if (!API_BASE) {
    throw new Error("VITE_API_URL not configured — running in local mode.");
  }
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "API error");
  return data;
}

export const api = {
  createGroup: (body) => request("/groups", { method: "POST", body: JSON.stringify(body) }),
  joinGroup: (body) => request("/groups/join", { method: "POST", body: JSON.stringify(body) }),
  runDraw: (groupId) => request(`/groups/${groupId}/draw`, { method: "POST" }),
  getMyMatch: (groupId, userId) => request(`/groups/${groupId}/my-match?user_id=${userId}`),
  suggestGifts: (body) => request("/suggest-gifts", { method: "POST", body: JSON.stringify(body) }),
};