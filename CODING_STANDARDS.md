# Writer Paper coding standards

## TypeScript and React

- Use strict TypeScript. Narrow unknown inputs at the boundary. Avoid explicit
  any, non-null assertions, ignored promises and lint suppressions.
- Keep production functions within 60 lines, three parameters and cyclomatic
  complexity 12. Use an options object for related arguments.
- Bound loops and caches. Clean up subscriptions, timers and event listeners.
  Keep state local and treat props as immutable.
- Use one component per file. Follow Writer’s feature-first structure. Place
  components, hooks, services and data under their owning `src/features/<name>`
  folder. Keep tests and stories beside the code they exercise.
- Use relative imports within a folder and the `@/` alias elsewhere. Import
  other features through their public entry points. Keep shared runtime code
  independent of features. The embeddable package in `src/core/engine` uses
  relative ESM imports with explicit `.js` extensions.
- Use `@dopamindlabs/writer-ui` for common components, icons, Tailwind tokens
  and `cn`. Add missing Lucide exports to Writer UI. Keep controls specific
  to a single feature there and put reusable Paper controls in `src/shared`.
- Treat documents, filenames and URLs as untrusted. Never log document contents
  or commit secrets, user documents, design sources or generated builds.

## Storybook

Keep visual guidance in Storybook. Use real components and shared values in
examples. Isolate storage, include failure and recovery states, and use play
functions to exercise interactions. Check both phone and desktop layouts.
Keep standalone design files and generated Storybook output out of Git. The
approved HTML screens in `src/app/storybook/screens` are the one exception.

## Accessibility

Target WCAG 2.2 AA. Use semantic HTML, accessible names, visible keyboard focus
and logical tab order. Check text contrast at 4.5:1 and control boundaries at
3:1. Respect reduced motion. Write user-facing text in British English.

## Review

Add a failing regression test before a bug fix. Co-locate tests and stories
with components. Cover default, disabled and interactive states where applicable.
Check keyboard behaviour manually and review Storybook accessibility findings.
Test behaviour through user interactions, accessible states and public APIs.

Use Conventional Commits. Describe behaviour changes and verification in each
pull request. Run `npm run check` before requesting review and commit lockfile
changes alongside dependency updates.
