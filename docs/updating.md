# Keeping a personal site up to date

Maintain reusable features and fixes in this template. Keep your site's configuration, content, and assets in a separate private repository.

For a personal repository that already shares history with this template, add the public repository once:

```bash
git remote add upstream https://github.com/JoeLanzi/portfolio.git
```

To bring in template changes:

```bash
git fetch upstream
git merge upstream/main
```

Review the merge and resolve any conflicts, especially in `portfolio.config.js`, content, and assets. Run the build and check your site before pushing. A push to the production branch can trigger a deployment.

GitHub's “Use this template” creates an unrelated history. The commands above need a one-time history reconciliation for such repositories; do not force-merge without reviewing the result. Never push personal content or secrets to the public repository.
