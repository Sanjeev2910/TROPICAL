import { getAuthToken } from "./auth";

const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

export const isApiConfigured = Boolean(API_BASE);

async function request(path, options = {}) {
  if (!API_BASE) {
    throw new Error("VITE_API_URL not configured — running in local mode.");
  }

  const token = getAuthToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  let data = {};
  try {
    data = await res.json();
  } catch {
    data = {};
  }

  if (!res.ok) {
    throw new Error(data.error || `API error (${res.status})`);
  }
  return data;
}

export const api = {
  createGroup: (body) =>
    request("/groups", { method: "POST", body: JSON.stringify(body) }),
  joinGroup: (body) =>
    request("/groups/join", { method: "POST", body: JSON.stringify(body) }),
  updateGroup: (groupId, body) =>
    request(`/groups/${groupId}`, { method: "PUT", body: JSON.stringify(body) }),
  deleteGroup: (groupId) =>
    request(`/groups/${groupId}`, { method: "DELETE" }),
  saveWishlist: (groupId, body) =>
    request(`/groups/${groupId}/wishlist`, { method: "PUT", body: JSON.stringify(body) }),
  runDraw: (groupId) =>
    request(`/groups/${groupId}/draw`, { method: "POST" }),
  handleDropout: (groupId, memberUserId) =>
    request(`/groups/${groupId}/dropout`, {
      method: "POST",
      body: JSON.stringify({ member_user_id: memberUserId }),
    }),
  getMyMatch: (groupId) =>
    request(`/groups/${groupId}/my-match`),
  getMessages: (groupId, threadId = "general") =>
    request(`/groups/${groupId}/messages?thread_id=${encodeURIComponent(threadId)}`),
  sendMessage: (groupId, body) =>
    request(`/groups/${groupId}/messages`, { method: "POST", body: JSON.stringify(body) }),
  updateGiftStatus: (groupId, status) =>
    request(`/groups/${groupId}/gift-status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    }),
  suggestGifts: (body) =>
    request("/suggest-gifts", { method: "POST", body: JSON.stringify(body) }),
};
