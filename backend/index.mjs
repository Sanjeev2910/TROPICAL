/**
 * Secret Santa Sorted backend starter.
 *
 * AWS Lambda handler for API Gateway HTTP API (payload v2) or REST API (v1).
 * Implement the TODOs with DynamoDB, Cognito, and Strands as the project grows.
 */

const corsHeaders = {
  "access-control-allow-origin": "*", // TODO: restrict to the deployed frontend origin.
  "access-control-allow-headers": "content-type,authorization",
  "access-control-allow-methods": "GET,POST,OPTIONS",
  "content-type": "application/json; charset=utf-8",
};

function json(statusCode, body) {
  return {
    statusCode,
    headers: corsHeaders,
    body: JSON.stringify(body),
  };
}

function getRequest(event) {
  const method = event.requestContext?.http?.method ?? event.httpMethod ?? "GET";
  const path = event.rawPath ?? event.path ?? "/";
  let body = {};

  if (event.body) {
    try {
      body = JSON.parse(event.isBase64Encoded ? Buffer.from(event.body, "base64").toString() : event.body);
    } catch {
      return { error: json(400, { error: "Request body must be valid JSON." }) };
    }
  }

  return { method, path, body, query: event.queryStringParameters ?? {} };
}

/** Main API Gateway entry point. Configure Lambda's handler as `index.handler`. */
export async function handler(event) {
  const request = getRequest(event);
  if (request.error) return request.error;

  const { method, path, body, query } = request;
  if (method === "OPTIONS") return json(204, {});

  if (method === "GET" && path === "/api/health") {
    return json(200, { status: "ok", service: "secret-santa-sorted-api" });
  }

  if (method === "POST" && path === "/api/groups") {
    return createGroup(body);
  }
  if (method === "POST" && path === "/api/groups/join") {
    return joinGroup(body);
  }
  if (method === "POST" && /^\/api\/groups\/[^/]+\/draw$/.test(path)) {
    const groupId = path.split("/")[3];
    return runDraw(groupId, body);
  }
  if (method === "GET" && /^\/api\/groups\/[^/]+\/members$/.test(path)) {
    const groupId = path.split("/")[3];
    return getGroupMembers(groupId);
  }
  if (method === "GET" && path === "/api/gift-ideas") {
    return getGiftIdeas(query);
  }

  return json(404, { error: "Route not found." });
}

// Replace each placeholder with input validation and the matching service logic.

function createGroup(_body) {
  return json(501, { error: "Create group endpoint is not implemented yet." });
}

function joinGroup(_body) {
  return json(501, { error: "Join group endpoint is not implemented yet." });
}

function runDraw(_groupId, _body) {
  return json(501, { error: "Pairing draw endpoint is not implemented yet." });
}

function getGroupMembers(_groupId) {
  return json(501, { error: "Group members endpoint is not implemented yet." });
}

function getGiftIdeas(_query) {
  return json(501, { error: "Gift ideas endpoint is not implemented yet." });
}
