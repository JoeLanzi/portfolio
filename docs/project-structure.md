# Project structure

| Path | Purpose |
| --- | --- |
| `portfolio.config.js` | Site content, appearance, asset paths, and chat settings. |
| `.env` | Local OpenAI credentials and model settings; ignored by Git. |
| `src/app/` | Next.js App Router pages, metadata, and API routes. |
| `src/app/blog/posts/` | Blog MDX files. |
| `src/app/projects/content/` | Project MDX files. |
| `src/app/utils/content.ts` | Server-side MDX collection loading and sorting. |
| `src/app/resources/` | App-facing exports from the root config. |
| `src/components/` | Portfolio components, including chat. |
| `src/features/chat/` | Chat client, conversation state, and shared types. |
| `src/once-ui/` | Local UI components, styles, and design tokens. |
| `src/middleware.ts` | In-memory API rate limiting. |
| `public/` | Public static assets, resume, and optional chat context. |
| `docs/` | Setup, content, and architecture documentation. |

`next.config.mjs` includes the MDX and public files in the chat function's deployment trace so the server can read them on Vercel.
