// Shared storage helper for Vercel Serverless Functions.
// Uses Upstash Redis / Vercel KV REST API when configured (persistent across cold starts),
// and falls back gracefully to globalThis in-memory store for instant zero-config deploys.

const KV_URL =
  process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "";
const KV_TOKEN =
  process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "";

export const isPersistentStore = Boolean(KV_URL && KV_TOKEN);

function memStore() {
  if (!globalThis.__sssVercelStore) {
    globalThis.__sssVercelStore = new Map();
  }
  return globalThis.__sssVercelStore;
}

async function kvCommand(args) {
  const res = await fetch(KV_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${KV_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
  });
  if (!res.ok) {
    throw new Error(`KV error ${res.status}`);
  }
  const json = await res.json();
  return json.result;
}

export async function getJson(key) {
  if (isPersistentStore) {
    const raw = await kvCommand(["GET", key]);
    if (!raw) return null;
    try {
      return typeof raw === "string" ? JSON.parse(raw) : raw;
    } catch {
      return null;
    }
  }
  return memStore().get(key) ?? null;
}

export async function setJson(key, value) {
  if (isPersistentStore) {
    await kvCommand(["SET", key, JSON.stringify(value)]);
    return;
  }
  memStore().set(key, value);
}

export async function deleteKey(key) {
  if (isPersistentStore) {
    await kvCommand(["DEL", key]);
    return;
  }
  memStore().delete(key);
}
