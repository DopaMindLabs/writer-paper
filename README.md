# Writer Paper

Drawing app and drawing library. [Konva](https://konvajs.org) paints every stroke, shape and layer.
The standalone app uses the public API of the library.
Each installation saves canvases in IndexedDB. Clearing app data removes
these local copies. Export a Paper file (JSON) for an editable backup before
clearing data or moving to another device.

## Standalone apps

Use Node.js 24 and `npm ci`. All targets start from `src/main.tsx`.
On first open, finish the illustrated butterfly or choose **Blank canvas**.
**Another drawing** cycles through the sunset, moonlit and rose gardens.
The butterfly and your ink are separate editable layers. The first stroke saves the drawing
without moving the paper. Open **Gallery** to switch canvases, search typed text
and tags or import JSON. **Gallery options** includes a sample drawing and installation.

- Tap the active **Brush** to choose a preset. Open **Size and opacity** beside
  **Colour** to see a sample stroke as you adjust it. On tablets the icon-only toolbar
  sits opposite your drawing hand. Change finger input in **Settings**.
  Pinch or scroll over a detail to zoom in or out. The **+** and **−** keys zoom
  around the centre. **Fit canvas** brings the page back.
  Touch and hold or press the pen button for the quick menu. Choose **Move canvas**
  there or in **More** to pan with one pointer.
  **New canvas** starts with one empty Ink layer. A starter, template or picture
  you choose applies only to the current canvas.
- Use the drawing tools for brush strokes, shapes, fills, selection and text.
  Open **More** for pictures, annotations, focus, settings and flipbooks.
  Phones put additional drawing tools in **More tools**.
- **Layers** and **Adjust** affect the current frame. The guide panel controls
  paper, rulers and symmetry. **More → Canvas size → Paper settings** sets
  line colour, snapping and export visibility on the open canvas.
  **Settings** sets the paper defaults for new canvases.
- In **Gallery**, use **Select several** to tag, move, duplicate, export or delete
  canvases. Undo a deletion in the gallery within ten seconds.
- Choose **More → Layouts → Minimal** for Pen, Eraser, Colour and Undo.
  Press the active Pen again for Pencil, Marker, Size and Opacity.
  Other tools remain available in **More**.
- **Export** offers Paper, PNG, JPEG, SVG, PSD, TIFF, PDF and BMP. A drawing
  SVG embeds an image. PDF can include all frames. JSON imports are limited
  to 64 MB.

Section 3 of the [functional spec](src/app/storybook/guides/functional-spec.md) records
what is connected and which approved designs still need implementation.

| Target | Commands | Output |
| --- | --- | --- |
| Web | `npm run dev` or `npm run build` then `npm run preview` | Serve web-dist at the site root on HTTPS or localhost |
| Desktop | `npm run desktop:dev` or `npm run desktop:build` | Tauri 2 bundles under desktop/target/release/bundle |
| Android | `npm run mobile:android` then `cd android && ./gradlew assembleDebug` | Debug APK in app/build/outputs/apk/debug |
| iOS | `npm run mobile:ios` then `npx cap open ios` | Run the App scheme in Xcode on a simulator |

Desktop requires [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/).
Android uses JDK 21 and SDK 36. iOS requires macOS and Xcode 26 or later.
The mobile commands generate or sync Capacitor 8 projects and bundle the local
web files. Keep reproducible native changes in scripts/mobile.mjs. The native
share sheet offers export destinations. Store releases require developer signing.

Use `npm run build:package` for the library only. npm prepare runs this command
when Writer installs a Git revision. Only dist, metadata and notices ship to
consumers. Run `npx playwright install chromium` and `npm run test:e2e` after a
combined build (`npm run build:vercel`) to test desktop and phone layouts,
offline installation and Storybook navigation.

## Vercel deployments

Connect `DopaMindLabs/writer-paper` to its own Vercel project using the GitHub
integration. Use the repository root, Node.js 24 and the default production
branch `main`. Pushes to `main` deploy to production and pushes to every other
branch, including `develop`, create a preview. Keep the same branch URL when
testing saved pages, as each preview origin has its own browser storage.

Vercel builds two public services from the repository root. Each runs
`npm ci`. The `app` service runs `npm run build` and serves `web-dist/`.
The `storybook` service runs `npm run build:storybook:service` and serves
`storybook-static/`. Its files live under `storybook/` because Vercel
forwards the full request path. The more specific rewrite comes first.
Each service sets its own response headers. The sketchbook's content
security policy applies only to `app` so Storybook can render its previews.

| Path | Content |
| --- | --- |
| `/` | Installable Writer Paper sketchbook |
| `/storybook/` | Storybook components and design guides |
| `/storybook/?path=/docs/guides-start-here--docs` | Start here guide |

Run `vercel dev --local` to build both sites and check the routing locally.
Restart it after edits. Use `npm run dev` and `npm run storybook` for hot
reload. For the combined browser tests, `npm run build:vercel` puts both
sites in `web-dist/` and `npm run preview` serves them together.

Only the sketchbook is available offline. Both frontends run in the browser
and need no service bindings. Tauri and Capacitor package the native apps.
The release workflow packages the two sites separately.

### Preview smoke tests

[E2E smoke (Vercel preview)](.github/workflows/e2e-preview.yml) runs Chromium
against successful previews. It checks the deployed content security policy,
the sketchbook's offline worker and the interactive Storybook guide. Browser
policy violations fail the run. These tests are separate from local coverage.

Set `VERCEL_AUTOMATION_BYPASS_SECRET` in GitHub Actions using this project's
Vercel **Protection Bypass for Automation** value. The workflow reports a
skip if it is missing. Only a validated Paper preview receives the initial
request header. The temporary cookie file is removed after the run.

GitHub delivers deployment events and manual runs once the workflow is on
the default branch. While `main` is the default, pushes to `develop` also
wait for the commit's Vercel status and test its branch URL. After switching
the GitHub default to `develop`, keep Vercel's production branch set to `main`.

To retest, use **Run workflow** with the full HTTPS preview origin. Locally,
install Chromium and set the automation secret in your environment for a
protected preview, then run
`E2E_BASE_URL=https://writer-paper-git-develop-shavindra.vercel.app npm run test:preview`.

## Install and work offline

Serve the contents of `web-dist/` at the root of a dedicated HTTPS origin.
For local testing run `npm run build` then `npm run preview` on localhost.
Serve `sw.js` as JavaScript, and let browsers revalidate it and index.html.
The development server and Storybook do not register a service worker.

1. Open **Gallery → Gallery options** while online and wait for **Ready to use offline**.
2. Select **Install Writer Paper** when offered. On Android and desktop the
   browser menu can also offer installation. In Safari on iOS, tap Share and
   Add to Home Screen. On macOS choose File → Add to Dock.
3. Launch the installed copy online once and verify offline readiness there.
   Browser profiles and home screen apps can have separate storage. Use a
   JSON export to move editable drawings between them.

The service worker caches only the built app files. The browser stores drawings
separately in IndexedDB. An update waits until all open Paper windows close.
Finish editing, resolve any save failure and close all windows to apply the update.
Export a backup if a save fails. Clearing site data removes local drawings.

Desktop and mobile commands use `npm run build:native` to populate
`native-dist/` without a web manifest or service worker. CI checks the native
output and exercises installation, offline drawing and update timing in Chromium.

## Source structure

Paper follows [Writer’s feature-first layout](https://github.com/DopaMindLabs/writer/tree/d48bb715f5df333ae35fd1761e0a5ff6e661e4f4/src).
Start with the feature that owns the behaviour. For example, the gallery keeps its
components, stories and tests in `src/features/gallery/components` and its selection
and undo logic in `src/features/gallery/hooks`.

| Folder | Responsibility |
| --- | --- |
| `src/app` | App composition, screens, global styles and Storybook guides and references |
| `src/features` | Brushes, canvas, colour, drawing, export, flipbook, focus, gallery, installation, layers, settings and templates |
| `src/editor` | Workspace state, canvas rendering, tools and gestures used across features |
| `src/core` | The embeddable drawing engine in `src/core/engine`, device storage and offline support |
| `src/shared` | Paper controls, hooks and utilities used by multiple features |

Import another feature from its `index.ts` with a path such as `@/features/gallery`.
The small entry points `layers/services`, `settings/services` and `templates/data`
let storage and editor code use the same logic without loading the screens.
ESLint checks these boundaries in `scripts/featureImports.mjs`.

The standalone app and Storybook use [Writer UI](https://github.com/DopaMindLabs/writer-ui)
for design tokens, buttons, fields, menus, file pickers, swatches and icons. Import
drawings from `@dopamindlabs/writer-ui/icons` and type icon props with `IconSource`
from `@dopamindlabs/writer-ui/Icon`. Use `IconButton` for tools and `ButtonBase`
for controls with custom content such as canvas thumbnails. Add missing icons
in Writer UI first. Pin its full Git commit in `devDependencies` and commit the
updated lockfile. The embeddable package has no Writer UI dependency.

Writer UI groups launcher artwork by platform under `@dopamindlabs/writer-ui/icons`.
Vite and Storybook serve the `pencil-` files from `web` without the prefix to keep
installed icon URLs stable. Tauri uses the pencil artwork in `desktop`. Capacitor
copies the resources from `android` and `ios` and uses `desktop/pencil.png` for
the splash screen. Update the artwork in Writer UI and refresh the Git pin here.

## Coverage checks

Run `npm ci` with Node.js 24 and `npx playwright install chromium` first.
GitHub Actions runs both checks on pull requests, pushes to `develop` and
`main`, and release tags. It keeps both coverage reports for 14 days.

| Command | Scope | Local report |
| --- | --- | --- |
| `npm run test:coverage` | Vitest and V8 across the library, shared UI and app | `coverage/index.html` |
| `npm run test:e2e:coverage` | Playwright and Monocart across the standalone web app and shared UI | `e2e-coverage/index.html` |

`npm run check` includes the unit check. Vitest maps the package entry points
to TypeScript. CI separately installs the compiled package from Git. Writer's
unit minimums are 98.2% lines, 97.09% statements, 96.73% functions and 92.01%
branches. The standalone app must also reach 95% on each measure across
`app`, `features`, `editor`, device storage, offline support and shared runtime code.

The browser check builds the PWA and Storybook in `coverage-web/` with web
source maps. Release archives and Vercel use a separate build. The report
measures the web UI exercised in Chromium. Tests simulate the Capacitor
bridge for file sharing. Storybook, the generated service worker and native
platform code are outside the browser coverage totals.

`npm run coverage:ratchet` checks the most recent browser report against
`coverage-baseline.json`. A drop below any floor fails. When a result leaves
room to raise a floor by at least five points with two points to spare, the
local check updates the baseline. Commit the raised floors with the tests.
CI rejects uncommitted increases and never rewrites the baseline.

## Storybook design reference

The approved HTML screens in **Screens** define how Paper looks. The **Drawing app**
stories and the standalone app use the same feature components and shared controls.
**Sketchbook → Drawing** connects them to the editor with an in-memory gallery.
The editor owns input and drawing state. Device storage lives in `src/core/storage`.
Web and native builds exclude Storybook, fixtures and the HTML references.

Run `npm ci` with Node.js 24, then `npm run storybook` and open
[Start here](http://localhost:6006/?path=/docs/guides-start-here--docs).

- **Guides** covers interactions and accessibility. It also holds the [functional spec](src/app/storybook/guides/functional-spec.md) and
  [design guide](src/app/storybook/guides/design-guide.md) of the new standalone drawing app.
- **Screens** shows its 114 approved screens as HTML, from `src/app/storybook/screens/html`.
- **Parts to build** shows the parts of those screens that have no React version yet.
- **Drawing app** shows the shared React components in `src/features`.
- **Primitives** shows button and input variants, sizes and disabled states.
- **Sketchbook** demonstrates the app, drawing tools and gallery.
  Each story starts with temporary pages. It never writes to the app database.

Run `npm run check` to build the library and both sites, lint, type-check and
run tests. Use `npm run build-storybook` to build the reference separately in
`storybook-static/`. The GitHub Actions artifact
contains the Storybook archive. Serve its contents over HTTP to browse it.
See [NOTICE.md](NOTICE.md) for the library’s licensing status.

## Use in another project

Install this package directly from GitHub with npm. Pin the full
commit SHA of a tested revision and commit the resulting lockfile.

```sh
npm install "git+https://github.com/DopaMindLabs/writer-paper.git#<commit-sha>"
```

Use Node.js 24 and allow the npm prepare script to compile the library.
Run `bash scripts/check-git-install.sh` here to test the current commit in
a temporary project. For offline distribution, `npm pack` produces an archive
with JavaScript and declarations.

| Import | Contents |
| --- | --- |
| `/drawing` | Documents, editing, brushes, colour, rulers and selections |
| `/drawing/export` | Rendering, picture import, playback and file export |
| `/drawing/stage` | `DrawingStage`, which shows a drawing in a page |

## Contributions and delivery

Start feature branches from `develop` and open pull requests into `develop`.
Promote reviewed changes to `main` for release. The workflow names both
branches explicitly so changing the default branch leaves the checks intact.
Follow [the coding standards](CODING_STANDARDS.md).

GitHub Actions checks every pull request and pushes to either branch.
Download the package, web, Storybook, desktop, Android debug and iOS simulator builds from the workflow run. Pushing a
version tag such as `v0.2.0` on a reviewed main commit runs the same checks
and publishes the tested archives and SHA-256 checksums to GitHub Releases.

## Drawing API

The drawing imports below expose the tools to a host.
The host supplies controls, input samples, fonts, camera or file access and storage.
`parseDrawing` reads a saved file and `validateDrawing` checks decoded JSON.
Both accept `DrawingDocument` version 2 and reject anything else.

```ts
import {
  brush, createDrawing, newCanvas, paint, serializeDrawing, parseDrawing,
} from '@dopamindlabs/writer-paper/drawing';
import { renderDrawing, exportDrawing } from '@dopamindlabs/writer-paper/drawing/export';

const editor = createDrawing(newCanvas({
  width: 640, height: 480, paper: { style: 'dots', spacing: 16 },
}));
const ink = brush('fountain', { colour: '#254163', width: 12 });

editor.edit((draft) => {
  paint(draft.frames[0].layers[0], [
    { x: 30, y: 80, pressure: 0.2 },
    { x: 140, y: 20, pressure: 0.8 },
    { x: 250, y: 90, pressure: 0.4 },
  ], { brush: ink, paper: draft.paper, symmetry: {
    mode: 'vertical', centre: { x: 320, y: 240 },
  } });
});

const saved = serializeDrawing(editor.getDocument());
const reopened = parseDrawing(saved);
const preview = renderDrawing(reopened, { preview: true });
const png = await exportDrawing(reopened, { format: 'png', transparent: true });
```

Use one synchronous `edit` per completed gesture. An invalid edit throws before
commit. Unchanged drafts produce no event. `getDocument()` returns a frozen
snapshot. `subscribe` receives `{ drawing, origin }` and returns an unsubscribe
function. Origins are `edit`, `undo`, `redo` and `external`. Use `undo()`, `redo()`,
`canUndo` and `canRedo` for the last 100 edits. `setReadOnly(true)` blocks local
edits and history traversal. `applyExternal` replaces a changed drawing and clears
history. Hosts can also use the helpers directly on a mutable `newCanvas()`.

## Tools

Coordinates are in drawing pixels, with the origin at top left. Angles are in
degrees. Opacity, pressure, flow and colour tolerance use the range 0 to 1.
Colours are six-digit hex strings. Frame, layer and mark indices start at zero.
Layers and marks paint in array order from back to front.

| Board | API and behaviour |
| --- | --- |
| C, X2–X8 | Spread `paperSize('A4', 300, true)` into `newCanvas` for a rotated print size. Choose blank, dots, grid or ruled paper, change spacing, snap and strength, or set a transparent background. Use `makeTemplate` for a locked guide layer and `starter` for editable warm-ups. A render `view` selects a rectangle, including negative coordinates on an infinite canvas. |
| D, E1–E4 | `brushNames` lists presets. Override the tip, texture, pressure curves, tilt, twist, spacing, steadiness and variation in `brush`. Use `bitmap` for custom tips and textures. Pass a different unsigned 32-bit `seed` per gesture for repeatable variation. Store presets in `draft.brushes` or exchange them with `brushFile` and `importBrush`. |
| J, K | `paint` and `strokePaths` accept a ruler, angle step, paper and symmetry. Rulers use line endpoints, two to four Bézier controls, ellipse centre and radius point, or vanishing points. `perspectiveGrid` returns guide segments. `symmetries` supports horizontal, vertical, both, angled and radial copies. |
| F1–F6 | Use `hex`, `rgb`, `cylindrical`, `fromCylindrical` and `harmony`. The cylindrical models use degrees and two unit values. Build palettes with `paletteFromPixels`, copy a preset from `palettes` or use `importPalette` and store it in `draft.palettes`. |
| G, Y1–Y3 | Use `makeLayer`, `duplicateLayer`, `moveLayer`, `deleteLayer` and `updateGroup`. Layers carry names, labels, visibility, lock, opacity, blend, clipping and adjustment settings. `maskSelection` takes a polygon. `paint` and `addMarks` respect locks and capture alpha lock on new marks. `saveElement` copies chosen layers. Store the copy in the host library and use `placeElement` to insert a transformed copy. |
| I, M | `select` returns mark indices for a lasso or similar colour, with add, subtract and invert modes. Pass the indices to `transform`, `editSelection` or `cropToSelection`. Use negative scale to flip, or a six-value canvas matrix to skew. Recompute indices after reordering or deleting objects. `eraseStrokes` removes whole strokes. Hard and soft eraser brushes remove pixels. |
| M | `makeShape`, `shapeMarks`, `makeText` and `makeFill` produce marks for `addMarks`. Fill a connected area with a colour or linear or radial gradient. The all-layers option samples ink on the current and underlying layers in the same frame. Paper guides do not stop a fill. `tidy: true` explicitly enables shape recognition for a gesture. Freehand input stays as drawn by default. |
| T1–T4, S4 | Decode a browser image Blob with `readPicture` from the export module, or supply `{width, height, data}` with RGBA bytes. `scanSketch` rectifies four source corners in order from top left clockwise, with optional cleaning and monochrome. `addPicture` creates an image, annotation or tracing layer. Put `annotate` marks and ink on a layer above it. |
| H | Set `layer.adjust` for colour balance, HSL, brightness, contrast, blur, sharpen, greyscale and inversion. Apply to multiple layers in one edit. The export module provides `adjustSelection` and `rasteriseSelection` to replace chosen marks with a bitmap, plus `flatten` and `mergeDown`. These operations can be undone through the editor. |

## Playback and export

Use `newFrame`, `duplicateFrame`, `deleteFrame` and `importFrames` to build a
flipbook. Pass `frameAt(doc, elapsedMs)` as the render frame for loop-aware
playback. Set `preview: true` and `onion: { before: 2, after: 1, opacity: 0.3 }`
to show neighbouring frames. Previews include guides and tracing pictures.

For a time-lapse, call `recordTimeLapse(editor)`, then `pause()`, `resume()`
or `stop()` on the recorder. The returned timeline keeps the initial snapshot
and up to 599 recent changes. Seek with `timeLapseAt(timeline, elapsedMs)`.
`exportVideo` accepts a drawing or timeline. It records WebM in a browser with
canvas capture and MediaRecorder support. Choose a target `durationMs`, use
`realTime: true` for recorded edit intervals, or use the drawing frame rate.
An `AbortSignal` cancels recording.

`exportDrawing` resolves to a Blob. It omits trace pictures by default and
honours the paper export setting. Set `includeTraces` or `includeGuides` to
override these choices. Use `layers: [0, 2]` or
`selection: { layer: 0, indices: [1, 3] }` to restrict the result.

| Format | Contents |
| --- | --- |
| `paper` | Editable JSON with excluded marks removed. A frame or selection restricts the file to one frame. Use `serializeDrawing` for complete local saves, including references. |
| `png`, `jpeg`, `bmp`, `svg` | One rendered image. PNG supports transparency. SVG embeds a PNG to retain brush textures. JPEG and BMP flatten to RGB. |
| `psd`, `tiff` | PSD preserves rendered layers with blend, clipping and opacity. TIFF contains the composite followed by individual raster pages. Masks and adjustments are baked into the layer pixels. |
| `pdf` | One raster page at the document DPI, or one per frame with `allFrames: true`. |

Use `exportLayers` for separate PNG, PSD or TIFF files. It returns an array
of `{index, name, blob}` in layer order. With `transparent: true`, `trim: true`
crops empty edges. PDF and PSD encoders load on demand.

## Show a drawing in a page

`new DrawingStage(container)` fills an element with Konva canvases. `show(drawing, {scale, view})`
paints the drawing and keeps the pixels of each layer, so a new mark is painted alone.
Pass `inProgress: true` while a gesture changes the drawing.
`showOverlay({marks, selection, lasso})` draws above the drawing until the next `show`.
Use it for new ink on the front layer. Erasing, blending and clipping need `show`.
Call `clearCache()` after a font loads and `destroy()` when the element goes away.
`pickColour` reads the colour at a point.

Render at most 24 million pixels per canvas
and 16,384 pixels per side. Use `view` or reduce `scale` for larger drawings.
Embedded RGBA pictures are limited to 36 MiB each. JSON import and save accept
up to 64 × 1024 × 1024 characters. The host should report file and rendering
errors before replacing its saved copy.
