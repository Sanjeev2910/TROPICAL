# Backend starter

`index.mjs` is the AWS Lambda entry point for API Gateway. Set the Lambda handler to `index.handler` and connect the routes in API Gateway. It supports API Gateway HTTP API (payload v2) and REST API (payload v1) event shapes.

Implemented now:

- `GET /api/health`
- JSON request parsing, CORS headers, and JSON responses
- Route placeholders for creating and joining groups, drawing pairings, listing members, and gift ideas

The feature routes return HTTP 501 until you implement their handler functions. Add Cognito authorization and DynamoDB access as you build them. Restrict the CORS origin before deployment.
