# Working on Writer Paper

Read README.md and CODING_STANDARDS.md before editing. Keep the checkout
independent of Writer. Use Storybook as the design reference. Update the
component stories and relevant guides in src/app/storybook/guides with each UI change.
Exclude separate design source files and generated output. The approved
screens in src/app/storybook/screens are the exception: keep them as drawn, and change
them only when the design changes. Build the drawing app from
src/app/storybook/guides/functional-spec.md and src/app/storybook/guides/design-guide.md.
Follow Writer’s feature-first layout in README.md. Use Writer UI for shared
components and icons. Keep the embeddable package independent of the app.
Use Node.js 24 and npm ci. Run npm run check and report any skipped checks.
Target develop for normal contributions. Leave default-branch changes and
release tags to the maintainer.
