# Setup and deployment

## Local development

Use Node.js 22 and npm. From the repository root:

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Open http://localhost:3000. On macOS or Linux, use `cp .env.example .env` instead. The site can run without an API key, but chat requires one.

`.env` is ignored by Git. Set these values locally and in Vercel for the environments that need chat:

| Variable | Purpose |
| --- | --- |
| `OPENAI_API_KEY` | Server-side OpenAI API key. |
| `OPENAI_MODEL` | Model name; code defaults to `gpt-6-luna` if unset. Use a model your account can access. |
| `OPENAI_REASONING_EFFORT` | Reasoning effort; code defaults to `low` if unset or invalid. `.env.example` sets `none`. |

The code accepts `none`, `low`, `medium`, `high`, `xhigh`, and `max`; model support can vary. Restart the local server after changing `.env`.

```bash
npm run dev    # Development server
npm run build  # Production build
npm run start  # Serve a completed production build
```

## Vercel

Import the GitHub repository into Vercel and configure the OpenAI variables in project settings. Check `baseURL` and `chat.allowedOrigins` in `portfolio.config.js` for the deployed domain. Vercel's Git integration builds new commits: the production branch deploys to production, and other branches normally create previews. Confirm the production branch and domain in Vercel settings.

Config, MDX, and asset changes are included in a new deployment. Vercel environment variable changes apply to new deployments, so redeploy after changing them. Do not commit `.env` or put secrets in `portfolio.config.js`.

## Troubleshooting

- Chat errors: check the key, model access, API billing, and `chat.allowedOrigins`. Inspect the server or Vercel function logs.
- A `429` from an API route means middleware rate limiting was triggered; see [chat](openai-chat.md).
- Builds need network access to fetch fonts configured through `next/font/google`.
