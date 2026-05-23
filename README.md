# OpenAI Chatbot Backend API (Node.js + Express)

OpenAI Chatbot Backend project. It provides a secure and deployable REST API that integrates with OpenAI, manages conversation memory by session, and applies rate limiting plus centralized error handling.


## Features

- Start and chat with AI by session
- Session cleanup:
  - Automatic stale-session cleanup by TTL
  - Manual session deletion endpoint: DELETE /api/session/:sessionId
- IP-based rate limiting (default: 50 requests / 15 minutes)
- In-memory conversation memory with configurable history cap
- OpenAI chat completion via gpt-4o-mini (configurable)
- Misc: Logging, Health check

## Tech Stack

- Node.js
- Express.js
- OpenAI official Node SDK
- dotenv
- cors
- helmet
- express-rate-limit
- uuid

## Prerequisites

| Tool | Required Version | Notes |
| --- | --- | --- |
| Node.js | >= 20.0.0 | Node 18 can work for most dependencies, but Node 20 is the project baseline. |
| npm | >= 10.0.0 | / |
| OpenAI API Key | Active key required | Needed to call OpenAI chat completions. |

## Project Structure

```text
project-root/
|
|-- src/
|   |-- server.js
|   |-- routes/
|   |   `-- chatRoutes.js
|   |-- controllers/
|   |   `-- chatController.js
|   |-- services/
|   |   `-- openaiService.js
|   |-- middleware/
|   |   |-- errorHandler.js
|   |   |-- rateLimiter.js
|   |   `-- requestLogger.js
|   |-- storage/
|   |   `-- memoryStore.js
|   |-- utils/
|   |   `-- AppError.js
|   `-- config/
|       `-- env.js
|
|-- .env.example
|-- package.json
|-- README.md
`-- .gitignore
```

## Installation and Setup

1. Clone or copy this project.
2. Install dependencies:

```bash
npm install
```

3. Copy .env.example to .env.
4. Set OPENAI_API_KEY in .env.
5. Start development server:

```bash
npm run dev

# for production run
# npm start
```
6. Verify health endpoint: GET http://localhost:3000/health.

Notes:
- In production mode, CORS uses allowlist from CORS_ALLOWED_ORIGINS.
- In development mode, CORS is permissive for easier local integration.

## API Endpoints

### Health Check

- Method: GET
- Path: /health

Success response:

```json
{
  "status": "ok"
}
```

### Chat Completion

- Method: POST
- Path: /api/chat

Request body:

```json
{
  "message": "Hello",
  "sessionId": "optional-uuid"
}
```

Behavior:
- If sessionId is missing, server creates a new UUID session.
- Conversation history is loaded from in-memory store and sent to OpenAI.
- Assistant response is stored back into the same session.

Success response:

```json
{
  "sessionId": "5b43e5d4-bf1d-4631-b79d-bec7b4f9d6b5",
  "reply": "Hello! How can I help you today?"
}
```

### Delete Session

- Method: DELETE
- Path: /api/session/:sessionId

Success response:

```json
{
  "success": true,
  "message": "Session deleted successfully.",
  "sessionId": "5b43e5d4-bf1d-4631-b79d-bec7b4f9d6b5"
}
```

## Error Handling

All API errors return this standard JSON shape:

```json
{
  "success": false,
  "message": "Error message"
}
```

Handled error cases include:
- Missing/empty message
- Invalid sessionId format
- Invalid JSON payload
- Rate limit exceeded (429)
- OpenAI API failure/auth/rate issues
- Route not found (404)
- Generic server errors (500)

## cURL Testing Examples

Health check:

```bash
curl -X GET http://localhost:3000/health
```

Chat without sessionId (auto-create):

```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"Hello"}'
```

Chat with existing sessionId:

```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"Tell me a joke","sessionId":"YOUR_UUID_HERE"}'
```

Delete a session:

```bash
curl -X DELETE http://localhost:3000/api/session/YOUR_UUID_HERE
```

## Deployment Guide (Render / Railway)

### Render

1. Create a new Web Service from this repository.
2. Build command:

```bash
npm install
```

3. Start command:

```bash
npm start
```

4. Set environment variables in Render dashboard:
- OPENAI_API_KEY
- PORT (optional, Render usually injects this)
- NODE_ENV=production
- CORS_ALLOWED_ORIGINS (comma-separated frontend domains)

## Production Notes

- This project uses in-memory storage by design.
- In-memory sessions reset on server restart or new instance deploy.
