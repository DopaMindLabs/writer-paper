# Writer Paper

This repository currently contains the UI primitives and development tooling for Writer Paper.
The application source has yet to be imported.

## Local development

Use Node.js 24 and npm. Run `npm ci`, then `npm run storybook` to browse the
Button and Input stories at http://localhost:6006. Run `npm run check` for
lint, strict TypeScript, unit tests and a static Storybook build.

Button, Input, their tests and stories, and supporting utilities were adapted
from [Writer](https://github.com/DopaMindLabs/writer/tree/f34b1bf/src/components/ui).
See [LICENSE](LICENSE) for terms.

## Contributions and delivery

Start feature branches from `develop` and open pull requests into `develop`.
Promote reviewed changes to `main` for release. The workflow names both
branches explicitly so changing the default branch leaves the checks intact.
Follow [the coding standards](CODING_STANDARDS.md).

GitHub Actions checks every pull request and pushes to either branch.
Download the static Storybook archive from the workflow run. Pushing a
version tag such as `v0.1.0` on a reviewed main commit runs the same checks
and publishes the tested archive and SHA-256 checksum to GitHub Releases.
