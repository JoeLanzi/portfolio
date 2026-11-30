# Receive template updates

Keep a personal copy of the site in your own repository and connect this repository as `upstream`. You can then merge new template features and fixes without copying files by hand.

## Set up a new personal repository

1. Create an **empty private repository** on GitHub. Do not initialize it with a README, license, or .gitignore.
2. Clone this template and connect your new repository. Replace the URL with your repository's URL:

```bash
git clone https://github.com/JoeLanzi/portfolio.git my-portfolio
cd my-portfolio
git remote rename origin upstream
git remote set-url --push upstream DISABLED
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

Your `origin` is now your private repository; `upstream` is the public template. The clone includes the template's existing Git history. Customize your site in the personal repository, commit your changes, and push them to `origin`. Connect that repository to Vercel for deployment.

GitHub's **Use this template** button creates a repository with unrelated history. For the update workflow above, use the clone method instead. If you already have an unrelated repository with personal changes, back it up before reconciling histories or moving your content; do not overwrite it with a fresh clone.

## Get updates

From your personal checkout, commit or otherwise save your work first, then run:

```bash
git fetch upstream
git merge upstream/main
```

Review the changes and resolve any conflicts, especially in `portfolio.config.js`, content, and assets. Then install dependencies if they changed, test, and push:

```bash
npm install
npm run build
git push origin main
```

If you resolve conflicts, complete the merge commit before pushing. A push to the production branch can trigger a deployment. Updates are not automatic: some template changes may require manual conflict resolution or configuration.

Keep secrets out of Git. A private repository protects its source files, but anything deployed under `public/` is accessible to site visitors.
