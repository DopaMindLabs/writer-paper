# Writer Paper coding standards

## TypeScript and React

- Use strict TypeScript. Narrow unknown inputs at the boundary. Avoid explicit
  any, non-null assertions, ignored promises and lint suppressions.
- Keep production functions within 60 lines, three parameters and cyclomatic
  complexity 12. Use an options object for related arguments.
- Bound loops and caches. Clean up subscriptions, timers and event listeners.
  Keep state local and treat props as immutable.
- Use one component per file. Keep variants in recipe modules and third-party
  UI adapters in `src/components/libs`. Reuse Button and Input from
  `src/components/ui` before introducing a new control.
- Treat documents, filenames and URLs as untrusted. Never log document contents
  or commit secrets, user documents, design sources or generated builds.

## Storybook

Keep visual guidance in Storybook. Use real components and shared values in
examples. Isolate storage, include failure and recovery states, and use play
functions to exercise interactions. Check both phone and desktop layouts.
Keep standalone design files and generated Storybook output out of Git. The
approved HTML screens in `src/screens` are the one exception.

## Accessibility

Target WCAG 2.2 AA. Use semantic HTML, accessible names, visible keyboard focus
and logical tab order. Check text contrast at 4.5:1 and control boundaries at
3:1. Respect reduced motion. Write user-facing text in British English.

## Review

Add a failing regression test before a bug fix. Co-locate tests and stories
with components. Cover default, disabled and interactive states where applicable.
Check keyboard behaviour manually and review Storybook accessibility findings.
Review snapshot changes individually.

Use Conventional Commits. Describe behaviour changes and verification in each
pull request. Run `npm run check` before requesting review and commit lockfile
changes alongside dependency updates.
