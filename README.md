# Portfolio Template

A Next.js portfolio with local MDX content and an OpenAI-powered chat. The UI uses the included Once UI components. No database or CMS is required.

## Run locally

Install Node.js 22 and npm, then run:

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Open http://localhost:3000. Add an OpenAI API key to `.env` to use chat; model access and API billing are required. Restart the dev server after changing environment variables.

## Customize

- `portfolio.config.js` - profile, pages, theme, routes, asset paths, and chat settings.
- `src/app/blog/posts/` - blog posts as MDX.
- `src/app/projects/content/` - project pages as MDX.
- `public/` - images, resume PDF, and additional chat context.
- `.env` - OpenAI key and model settings. Never commit secrets.

Content and config changes need a new deployment. Files under `public/` are accessible to visitors, including the chat context file.

To keep a personal repository updated with template changes, follow [Receive template updates](docs/updating.md).

## Documentation

- [Setup and deployment](docs/setup.md)
- [Content and customization](docs/customization.md)
- [Chat architecture](docs/openai-chat.md)
- [Project structure](docs/project-structure.md)
- [Once UI](docs/once-ui.md)
- [Keeping a personal site up to date](docs/updating.md)

Licensed under CC BY-NC 4.0.
