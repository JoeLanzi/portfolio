# Chat

The client sends a message, current page information, and an optional previous response ID to `POST /api/routes/stream-response`. The Node.js route validates the origin and request, builds context, and streams server-sent events back to the client.

The OpenAI Agents SDK receives one `runner.run` call per user message. The agent can call `get_content` to read a complete local blog post or project by slug; the SDK may make multiple model requests within the run. A run is limited to five turns. Follow-ups pass the previous response ID, and the agent is configured to store responses with OpenAI.

The context includes profile and experience from `portfolio.config.js`, project and blog summaries and excerpts, the current page, and the optional text file at `sources.portfolioContext`. The configured resume PDF is a link; its contents are not parsed. The optional webhook receives question metadata; inspect `src/app/api/lib/chatLogging.ts` before enabling it.

## Configuration

- `.env`: `OPENAI_API_KEY`, `OPENAI_MODEL`, and `OPENAI_REASONING_EFFORT`.
- `portfolio.config.js`: chat instructions, greeting, output limit, allowed origins, and content paths.

The API key stays server-side. Treat portfolio context and webhook settings as public. API calls incur usage charges according to your OpenAI account.

Middleware limits API requests to five per IP per 30 seconds and may block repeat offenders. Its state is stored in memory per instance, so limits and blocks are not shared across instances and do not persist reliably across restarts. Origin checks and this limiter are not a substitute for durable abuse protection.

## Code

- `src/app/api/routes/stream-response/route.ts` — agent, tool, and streaming endpoint.
- `src/app/api/lib/context.ts` — context assembly.
- `src/app/api/lib/request.ts` — request and origin validation.
- `src/features/chat/` — client request, conversation state, and shared types.
- `src/components/ChatPopup.tsx` — chat interface.
