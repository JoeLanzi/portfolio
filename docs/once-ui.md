# Once UI

The UI primitives, styles, and design tokens are maintained locally in `src/once-ui/`. Pages and components import layout and display components such as `Column`, `Row`, `Text`, `Heading`, and `Button` from `@/once-ui/components`.

Start with `style`, `display`, and `effects` in `portfolio.config.js` to change the theme and visual effects. `src/app/layout.tsx` imports the global Once UI styles and applies the theme. Edit `src/components/` or individual pages for site-specific layouts; edit `src/once-ui/` when changing the shared design system itself.
