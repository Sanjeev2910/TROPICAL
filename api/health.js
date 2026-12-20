import { handleCors, send } from "./_lib/http.js";
import { isPersistentStore } from "./_lib/store.js";

export default function handler(req, res) {
  if (handleCors(req, res)) return;
  return send(res, 200, {
    ok: true,
    runtime: "vercel-serverless",
    storage: isPersistentStore ? "upstash-redis" : "in-memory",
    ai: process.env.GEMINI_API_KEY
      ? "gemini"
      : process.env.OPENAI_API_KEY
        ? "openai"
        : "smart-ranked-fallback",
  });
}
