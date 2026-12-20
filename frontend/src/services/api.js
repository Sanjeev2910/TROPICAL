import { getAuthToken } from "./auth";

const EXPLICIT_API = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
// On Vercel production builds, automatically use same-origin /api serverless functions.
// During local `vite dev`, stay in local demo mode unless VITE_API_URL is configured.
const API_BASE = EXPLICIT_API || (import.meta.env.PROD ? "/api" : "");

export const isApiConfigured = Boolean(API_BASE);
export const apiBaseUrl = API_BASE;

async function request(path, options = {}) {
  if (!API_BASE) {
    throw new Error("API not configured — running in local mode.");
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
  health: () => request("/health"),
  authRegister: (body) =>
    request("/auth/register", { method: "POST", body: JSON.stringify(body) }),
  authLogin: (body) =>
    request("/auth/login", { method: "POST", body: JSON.stringify(body) }),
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
