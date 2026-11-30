# Customization

## Portfolio settings

Edit `portfolio.config.js` for profile and page content, social links, routes, theme, effects, gallery images, and chat settings. Set `baseURL` to the site hostname without `https://`. The files in `src/app/resources/` re-export this configuration for the app.

`sources.resume` controls the resume link. `sources.portfolioContext` points to a text file under `public/` used by chat; an empty value disables it. `sources.chatLogWebhook` optionally sends chat questions to a webhook. The config is part of the application bundle: do not put credentials or private webhook URLs in it.

## Blog and projects

Add `.mdx` files to `src/app/blog/posts/` or `src/app/projects/content/`. The filename becomes the URL slug: `my-post.mdx` becomes `/blog/my-post`. Entries are sorted by `publishedAt`, newest first. For example:

```mdx
---
title: "My post"
publishedAt: "2026-01-15"
summary: "A short description."
tag: "Engineering"
---

Post content goes here.
```

Project entries can also use fields such as `images`, `team`, and `link`; see existing project files for examples. Files are read from the repository.

## Assets and resume

Place images in `public/images/` and reference them by paths such as `/images/blog/example.webp`. Gallery entries are configured in `portfolio.config.js`. Replace `public/resume.pdf` and update `public/resume-context.md` separately: the chat reads the text context, not the PDF. All files in `public/` are publicly accessible.

Changes to these files must be deployed before visitors see them. See [chat](openai-chat.md) for assistant behavior.
