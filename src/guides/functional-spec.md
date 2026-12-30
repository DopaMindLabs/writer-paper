# Functional spec

What the standalone Paper app does, screen by screen. Use it next to the [design guide](./design-guide.md) and the screens in `src/screens/html`.

- **Covers:** Paper as its own app on computers, tablets and phones.
- **Leaves out:** the version inside Writer. Screen [Q](../screens/html/q-inside-writer.html) shows the idea, and it needs its own spec.
- **State:** 23 December 2026. The design was approved on 22 December. On 23 December the size and opacity button and the Minimal layout were redrawn, then every screen was reviewed for consistency twice. Later that day tablets and phones got full pages in place of large windows, and every screen was compared with Writer: Preferences became Settings, a page on every device, icons with words or letters went, and Guides, Tags and More moved into the side column that Layers uses. All of this is waiting for review. New screens: A2, A3, G2, G3, S43 to S45 (30 December), N2, O10, R19 to R34, S20 to S25 and U4. Section 3 tracks the running app. Section 6 describes the target behaviour.
- **Screen letters** such as B or S1 are links. In Storybook they open the screen. On GitHub they open its HTML.
- **Proposed** marks a choice to confirm before building. Smaller details that a still picture can't show, such as what a key does or what happens after an error, were written for this spec and can change too.

## 1. What Paper is

A drawing app that opens ready to draw. It suits quick sketches, study figures, tracing over a picture, labelled diagrams and short flipbooks. Everything stays on the device.

**In the first version:** all of section 6.

**Not in the first version**

- 3D stack. Its five screens are kept for later: [Z1](../screens/html/z1-stack-draw-one-slice-later.html), [Z2](../screens/html/z2-stack-tilted-later.html), [Z3](../screens/html/z3-stack-cut-open-at-one-slice-later.html), [Z4](../screens/html/z4-export-a-stack-later.html), [R15](../screens/html/r15-tablet-stack-later.html). No other screen offers it.
- Any AI (artificial intelligence) or recognition. Handwriting stays as drawn and can't be searched.
- Accounts, syncing between devices and working together on one canvas.

## 2. Open decisions

These change what gets built. Each has a proposal, so work can start.

| # | Question | Proposal |
| --- | --- | --- |
| 1 | The mobile app: the plan is Tauri, but this repository builds Android and iPhone with Capacitor | Settle this before any phone work. It changes files, sharing and the camera |
| 2 | Shortcuts, Appearance and Backups are named in Settings but not drawn. Storage is drawn for the bin only | Contents in 6.20. Draw them before building |
| 3 | The phone has a Layers button but no layers screen | Settled on 30 December: [drawn above the tools](../screens/html/s43-phone-layers.html), without dimming, so the drawing stays in view |
| 4 | Distort needs one corner to move alone. The engine can only move, turn, resize and slant | Add it to the engine, or ship without the button |
| 5 | Time-lapse and flipbook videos come out as WebM, which iPhone Photos doesn't save | Make MP4 files on iPhone and iPad |
| 6 | The website's security settings block the camera, which Scan a sketch and Camera need | Allow it for Paper's own address only |
| 7 | A way back after deleting a canvas | Settled on 30 December: deleting moves it to the [bin](../screens/html/aa6-bin.html), which clears after 30 days. The number of days is a setting: 6.1 |
| 8 | Pages people already made in the Sketchbook | Turn each into a canvas when the new app first opens, and keep the original until that works |
| 9 | Mute notifications in Focus. An app can't silence other apps | The switch is off the screen since 23 December |
| 10 | Slideshow and Sort had a button but no screen | Sort: a small menu (last changed, name, date made). Slideshow: its button is off the screen since 23 December |

## 3. What exists today

| Part | State |
| --- | --- |
| Drawing engine, `src/drawing` | Works, with tests. Section 6 names what each feature can use and what is missing |
| Shared React UI, `src/workspace` | The editor and the Drawing app stories use the same controls, bars, panels, windows and gallery tiles |
| Editor, `src/editor` | Connects the controls to pen and touch input, the active layer and the current frame. Preferences and the last starter stay on the device |
| Parts to build, `src/screens/parts` | HTML references for parts still to build |
| Screens, `src/screens/html` | All 182 screens as HTML |
| Standalone app, `src/app` | First open starts with an editable butterfly. Drawing and handwriting documents share one local library. Existing handwriting stays editable in its original format |

### Running workflows

- Draw immediately, use a starter or one of eight templates, or choose a paper size. Search the gallery by name, layer, typed text, album and tags. Open, duplicate, organise and delete canvases, or import Paper files.
- Draw and erase, make shapes, place text, fill an area, select and transform marks. Change brushes, palettes, paper and symmetry. Adjust the active layer and undo changes.
- Add a picture for tracing or annotation. Scan a sketch cleans up a chosen image using its full bounds. Use the frame strip for playback, timing, onion skins and frame edits. Export a drawing, layer or selection. PDFs can include all frames.
- Start a focus session or customise drawing hand, tools and pen preferences. The phone moves additional tools to a sheet. The tablet mirrors its side controls for left-handed use.

### Compare the running app with the screens

| Where | What to try |
| --- | --- |
| Saving | A failed write shows [Try again](../screens/html/a3-a-change-could-not-be-saved.html). Successful writes stay silent. |
| Drawing | [Size and opacity](../screens/html/r19-tablet-size-and-opacity.html) beside Colour opens a live stroke sample and two sliders. [Phone tools](../screens/html/s2-phone-drawing.html) use the pencil and ruler icon. |
| Tablet | [Icon tools](../screens/html/r1-tablet-drawing.html) sit opposite the drawing hand. [Layers](../screens/html/r3-tablet-layers.html) opens on the right. [Guides](../screens/html/r17-tablet-paper.html) and [More](../screens/html/r18-tablet-more-menu.html) open below the top bar. |
| Gallery | [Search](../screens/html/r12-tablet-search.html) has one focus outline. [Select several](../screens/html/r2-tablet-gallery.html) enables tags, albums, duplicate, export and delete. Undo lasts ten seconds in the gallery. |
| [More](../screens/html/o6-more-menu.html) | Change canvas dimensions, save the active layer as an element, export a time-lapse, choose a layout or arrange buttons. Minimal moves additional tools to More. |
| Export | Select several layers and preview them together. Share appears on browsers that provide the system share sheet. |

### Icons and pages to change in the app

Checked on 23 December 2026 against `feat/complete-paper` at `4a608b7`. The main tools, the zoom bar, the order of the top row and the side column already match the [design guide](./design-guide.md).

**Pages.** In the app, Preferences, New canvas, Export and the brush editor open as windows over the drawing at every size.

- Preferences becomes **Settings**, a page on every device: [X8](../screens/html/x8-settings-canvas.html), [R24](../screens/html/r24-tablet-settings-canvas.html), [S23](../screens/html/s23-phone-settings.html). Layouts moves inside it, under Buttons: [O7](../screens/html/o7-settings-layouts.html), [R8](../screens/html/r8-tablet-settings-layouts.html).
- On a tablet and phone the others are pages too: [R30](../screens/html/r30-tablet-new-canvas-size.html), [R31](../screens/html/r31-tablet-brush-editor.html), [R32](../screens/html/r32-tablet-export.html).
- The search boxes and the X open with a thick black focus outline. After a tap, show it only once a keyboard is used.

**Welcome butterfly.** At `e540dc3` the app opens on a butterfly with a sunset garden in its wings, with moonlit and rose gardens as the other two. Make the first one the [pastel pink, white and blue butterfly](../screens/html/x1-first-open-draw-straight-away.html). Take its curves and colours from `src/screens/images/butterfly-half.svg`. The groups in it are named `fore-wing`, `hind-wing`, `body` and `guide`. Each wing is one shape filled with a straight gradient, with round gradients that fade to nothing on top, all kept inside the wing.

**To match Writer.**

- Buttons with an icon and words get a black outline: Arrange buttons, New palette, Another. In the app the outline is grey.
- Buttons with words only are underlined, with no box, also beside a black one: Share, Cancel, Show on canvas, Change buttons, Delete for good, Try again, Undo, Empty bin and the choices on the first screen.
- Switches are 44 × 24 on touch screens. In the app they are 28 × 16 everywhere.
- Rows in phone menus, lists and Settings are 16 px.
- Phone sheets start with a grab handle.

**Icons.** Near twins, such as `wand-sparkles` for `wand`, can stay as they are.

| Where | Action | In the app | Use |
| --- | --- | --- | --- |
| Top bar | Back to the gallery | `chevron-left` | `arrow-left`, as in Writer |
| Top bar | Full screen, and leaving it | `expand`, `minimize` | `maximize-2`, `minimize-2`, as in Writer |
| Layers | Options for one layer | `ellipsis` | `ellipsis-vertical`, as in Writer |
| Layers | Mask | `circle-dashed`, the same as Soft edge | `eclipse` |
| Notices | Failed | `circle-alert` | `x` in red, as in the design system |
| Gallery, More menu | Tags | `tag` | `tags`. One tag in the side list keeps `tag` |
| More menu | Gallery | `images` | `layout-grid` |
| Gallery | Starters | `layout-template`, the same as Layouts | No icon. The pictures say it |
| Shapes | Arrow | `move-right`, the same as Straight gradient | `move-up-right` |
| Shapes | Keep square | `box-select`, the same as selecting a rectangle | `proportions` |
| Annotate | Freehand | Named "Draw around" | Name it Freehand |
| Annotate | Number | `circle-dot-dashed` | A 1 in a circle, drawn |
| Brushes | Edit brush | `sliders-horizontal`, the same as Adjust | `square-pen` |
| Guides | One-point perspective | `square`, the same as Rectangle | `square-square` |
| Flipbook | Show frames before and after | `layers` | `layers-2` |
| Focus | Colour | `palette` | The colour swatch |

### Work still open

- **Gallery and layouts.** Saved searches, imported and shared layouts, the full menu editor and the Appearance, Storage and Backups pages in Settings.
- **Layers and brushes.** Freehand masks, colour labels, selecting several layers in the layer list, brush imports and the palette library.
- **Paper and guides.** Saved custom sizes, movable ruler handles and adjustable vanishing points. The editor uses preset ruler positions.
- **Starting and pictures.** The timed Circles warm-up, camera capture and four-corner scan correction.
- **Motion.** Time-lapse keeps up to 600 steps in memory for the open canvas. The flipbook uses one frame strip. Per-layer tracks, importing pictures as frames and flipbook video export remain open.

## 4. What the app keeps

One store on the device. Nothing leaves it unless the person exports or shares.

| Thing | Holds | Rules |
| --- | --- | --- |
| Canvas | Title, drawing, album, tags, last view, dates, small picture | The title starts as Untitled. One album at most, any number of tags |
| Drawing | Size, resolution, paper, background, frames, palettes, brushes | The engine's version 2 document. Check it on the way in and out with `parseDrawing` and `serializeDrawing` |
| Frame | Layers, back to front | A plain drawing has one frame. A flipbook has up to 1,000 |
| Layer | Name, marks, eye, lock, opacity, blend, clip, mask, group, colour label | Up to 256 in a frame. Groups go one level deep |
| Album, tag | Name | Names are unique, ignoring capitals. Deleting one never deletes a canvas |
| Element | Name, collection, layers, favourite | Placing one makes an ordinary copy. Later edits to the element leave old canvases alone |
| Palette | Name, colours, collection, favourite | Up to 256 colours |
| Brush | Every setting in the brush editor | Ready-made brushes can be changed and put back with Reset |
| Layout | Which bar sits where, and the buttons on it | Saved as data, so it can be exported and shared |
| Recording | Steps for the time-lapse | Belongs to one canvas and is deleted with it |
| Settings | Everything in 6.20 | Apply at once, no Save button |

**Limits:** 16,384 px on the longest side, 25,000 marks in a layer, 100 undo steps, 64 MB for one drawing. A picture can have about 9.4 million pixels, so shrink larger photos on the way in. Most phone photos are larger than that.

## 5. Rules for the whole app

**Saving**

- Save by itself. **Proposed:** within one second of the last change, and again when the app goes to the background.
- Saving is silent. No Saved, no Saving…, no tick, on any screen. Screen [Q](../screens/html/q-inside-writer.html) shows Saved because that header belongs to Writer.
- If a save fails, keep the drawing on screen and show a notice with Try again: [A3](../screens/html/a3-a-change-could-not-be-saved.html), [R23](../screens/html/r23-tablet-a-change-could-not-be-saved.html), [S22](../screens/html/s22-phone-a-change-could-not-be-saved.html). It stays until a save works or it is closed. Export still works meanwhile. Never close a canvas that isn't saved.
- An older save that finishes late must not replace a newer one.

**Undo**

- One stroke, one slider drag or one menu action is one step.
- Undo covers the drawing. Zoom, open panels and the chosen tool are left alone.
- History lasts until the canvas is closed.

**Panels**

- One panel is open at a time. Opening another closes the first.
- Escape closes a panel and returns focus to its button. The active top button closes its panel. A tap outside dismisses a tool picker or More. With Layers, Adjust or Guides open, a stroke on the paper keeps the panel and paper in place.
- On tablets and computers, the top row switches between Guides, Adjust, Layers and More in one column. The drawing and controls fit beside it. Export opens its own window and Full screen hides all panels.
- At most two bars at the bottom: the tools, and options for the tool in use.
- The X in a window leaves without changing anything. The black button does the job. There is no Cancel and no Done. Only a mode on the canvas, such as a selection or Arrange buttons, ends with Done.

**When something can't be done**

- Show the one notice the app has: what happened in a few words, and one button. The [design guide](./design-guide.md) says where it goes.
- Canvases and elements move to the bin at once, with Undo. Delete for good and Empty bin ask first.
- Deleting palettes or layouts asks first, and names what goes.

**Access**

- Meet **WCAG** (Web Content Accessibility Guidelines) 2.2, level AA. The [design guide](./design-guide.md) has the numbers.
- Everything except drawing itself works from the keyboard. Anything that can be dragged also has buttons to move it.

## 6. Features

Each part lists the screens, what it does, and what the engine already offers.

### 6.1 Gallery

Screens: [B](../screens/html/b-gallery.html), [U2](../screens/html/u2-tag-several-at-once.html), [U4](../screens/html/u4-canvas-deleted-with-a-way-back.html), [R2](../screens/html/r2-tablet-gallery.html), [S1](../screens/html/s1-phone-gallery.html)

Details and quick view: [AA1](../screens/html/aa1-gallery-as-a-list-details-open.html), [AA2](../screens/html/aa2-quick-view-of-a-canvas.html), [AA5](../screens/html/aa5-gallery-as-pictures-details-open.html), [R40](../screens/html/r40-tablet-gallery-as-a-list-details-open.html), [R41](../screens/html/r41-tablet-quick-view-of-a-canvas.html), [R44](../screens/html/r44-tablet-upright-details-under-the-list.html), [S33](../screens/html/s33-phone-gallery-as-a-list.html), [S34](../screens/html/s34-phone-canvas-details.html), [S35](../screens/html/s35-phone-quick-view-of-a-canvas.html)

Bin: [AA6](../screens/html/aa6-bin.html), [AA7](../screens/html/aa7-empty-the-bin-asks-first.html), [AA8](../screens/html/aa8-settings-storage-days-in-the-bin.html), [R45](../screens/html/r45-tablet-bin.html), [R46](../screens/html/r46-tablet-settings-days-in-the-bin.html), [S39](../screens/html/s39-phone-bin.html), [S40](../screens/html/s40-phone-settings-days-in-the-bin.html), [S41](../screens/html/s41-phone-albums-tags-and-bin.html)

- Shows every canvas as a picture with its title, date and size. Flipbooks show their number of frames and a film mark.
- The side list has All canvases, Elements, Bin, Albums and Tags, each with a count. On phones it opens from the button at the top left.
- New canvas opens a blank canvas at once with the last size used. **Proposed:** the arrow or a long press opens the New canvas window (6.4).
- Import takes Paper files and pictures. A file that can't be read is named, and the rest still come in.
- Select several turns taps into choices. The heading becomes "3 selected" with Tags, Move to album, Duplicate, Export and Move to bin. Details stay closed while choosing several.
- One button in the heading switches between a list and pictures. The app remembers the choice. **Proposed**
- A click or tap chooses a canvas and opens its details: picture, size, dates, layers, album and tags, with Move to bin and Open at the foot. Details sit on the right on computers and tablets, under the list on an upright tablet, and in a sheet on phones.
- Opening details never moves a row or picture to another place in the list. A click on another canvas changes the details. X or Escape closes them.
- Quick view shows the picture large over the list. Open it with Space, the eye on a row or picture under the pointer, or the picture in the details. Touch screens have the eye in the details only.
- Arrow keys go to the previous and next canvas, in the list and in quick view. Swipe on touch screens. Space or Escape closes quick view and leaves the same canvas chosen.
- Double-click, Enter or Open opens the canvas.
- Move to bin takes a canvas out of the gallery, its album and its tags. A notice says so, such as “Mug, scanned” moved to bin, with Undo for ten seconds. Delete or Backspace does the same.
- The bin holds canvases and elements. It shows when each went in and how many days are left. Restore puts one back in its album or collection, with its tags. Delete for good asks first.
- Things leave the bin after 30 days. Settings, Storage takes any whole number of days from 1. **Proposed:** if a lower number would clear something at once, ask first and say how many.
- Empty bin asks first and says how many canvases and elements go for good. Afterwards the page says “Nothing in the bin”.
- An empty gallery shows the first open screen (6.3).

Engine: import and export are ready. Albums, tags, sorting and small pictures belong to the app.

### 6.2 Search and tags

Screens: [W1](../screens/html/w1-search-box-chosen.html), [W2](../screens/html/w2-search-results-in-the-gallery.html), [W3](../screens/html/w3-find-by-look-no-typing.html), [W5](../screens/html/w5-search-misspelt.html), [W4](../screens/html/w4-find-a-tool-inside-the-more-menu.html), [U1](../screens/html/u1-gallery-one-tag.html), [U3](../screens/html/u3-tags-on-a-canvas.html), [S12](../screens/html/s12-phone-tags.html), [S15](../screens/html/s15-phone-search.html), [R12](../screens/html/r12-tablet-search.html), [R18](../screens/html/r18-tablet-more-menu.html), [S11](../screens/html/s11-phone-more-menu.html)

- The box in the side list is the only search. ⌘K or Ctrl K goes to it. Results take the place of the canvases.
- It looks in canvas titles, albums, tags, typed text and labels inside drawings, element names and palette names.
- Before typing it offers recent searches, then Colour, When and Kind. These work without any words: choosing blue and This month shows "Blue, this month". On a tablet the side list scrolls to Kind.
- With words, the side list shows how many matches each kind has. Results come in groups: Canvases, Words inside, Elements, Palettes. The matching letters are bold.
- Words inside shows a close-up of the place in the drawing. Opening it goes to that spot.
- A misspelt word shows "Closest to" and the nearest matches. If nothing is near, say so and offer Clear search.
- Save this search keeps the words and filters. **Proposed:** saved searches sit above Recent.
- Tags are added from the More menu or for several canvases at once. Typing a new name adds the tag. A dash means only some of the chosen canvases have it.
- A tag's page lists its canvases. Chips narrow the list to canvases that also have another tag.
- The More menu has its own box for finding tools. It says where each tool lives and can add it to a bar.

Engine: nothing here yet. Text marks hold their words, so the app can read them. **Proposed:** work out each canvas's main colours when it is saved.

### 6.3 Starting

Screens: [X1](../screens/html/x1-first-open-draw-straight-away.html), [X2](../screens/html/x2-new-canvas-opens-with-a-squiggle.html), [X3](../screens/html/x3-same-squiggle-five-minutes-later.html), [X4](../screens/html/x4-warm-up.html), [X5](../screens/html/x5-templates.html), [S16](../screens/html/s16-phone-first-open.html), [R16](../screens/html/r16-tablet-first-open.html), [S17](../screens/html/s17-phone-new-canvas.html), [R34](../screens/html/r34-tablet-templates.html)

- The first time, the app opens on a [butterfly in pastel pink, white and blue](./design-guide.md) and invites people to draw the other half. The left wings and body are editable. A dotted guide mirrors the wings on the right and stays out of saves and exports. **Another drawing** cycles through three drawings, and this butterfly is always the first. Only the one you draw on enters the gallery. The first stroke goes onto a separate ink layer. The prompt disappears without shifting the canvas.
- Import in the first header opens a Paper JSON file. The other ways in are Blank canvas, Trace a picture, Scan a sketch and See a sample.
- On tablets, Starters opens the choices for a blank page. On other devices the starter strip offers Blank, Squiggle, Blot, Other half, Circles, Picture and Template. Another one makes a new drawing of the same kind.
- A new canvas opens with the last starter used.
- Circles opens a one-minute warm up. Another gives a new one. Only Keep it saves the canvas.
- Templates are Figure four panels, Figure one wide, Graph axes, Timeline, Lecture notes, Concept map, Storyboard and Comic page, plus any saved by the person. The lines sit on their own locked layer and stay out of exports unless that switch is off.

Engine: `starter` makes the squiggle, blot, other half and circles. `makeTemplate` makes all eight templates. Saving a canvas as a template belongs to the app.

### 6.4 New canvas and paper

Screens: [C](../screens/html/c-new-canvas.html), [R13](../screens/html/r13-tablet-new-canvas.html), [X6](../screens/html/x6-paper-switched-while-drawing.html), [X7](../screens/html/x7-zoomed-in-paper-scales-with-drawing.html), [X8](../screens/html/x8-settings-canvas.html), [R17](../screens/html/r17-tablet-paper.html), [S19](../screens/html/s19-phone-paper.html), [R30](../screens/html/r30-tablet-new-canvas-size.html), [S24](../screens/html/s24-phone-settings-canvas.html)

- Sizes: Screen, Square, A4, A5, Postcard, 4K video, Journal figure, any width and height, and sizes the person saves.
- Width and height take mm or px. Resolution is in **dpi** (dots per inch). The size in pixels updates while typing. A size past the limit says so and can't be created.
- On a tablet the sizes and settings share one page, with Create in the top row.
- Kind is Drawing or Flipbook. It can't change later. **Proposed:** adding a second frame turns a drawing into a flipbook.
- Paper is Blank, Dots, Grid or Ruled, and starts as Blank. It is a setting and can change at any time while drawing.
- Spacing is in mm, from 2 to 20. Strength sets how dark the lines are. Both are off while the paper is Blank.
- Scale with the canvas keeps the spacing in proportion when the canvas is resized. Zooming in spreads the lines but never thickens them.
- Snap to the lines pulls strokes onto the paper. Show in exports starts off.

Engine: ready. `newCanvas`, `paperSize` and `snapToPaper`.

### 6.5 Canvas and moving around

Screens: [A](../screens/html/a-drawing.html), [A3](../screens/html/a3-a-change-could-not-be-saved.html), [R23](../screens/html/r23-tablet-a-change-could-not-be-saved.html), [S22](../screens/html/s22-phone-a-change-could-not-be-saved.html), [P](../screens/html/p-full-screen-dark.html), [R1](../screens/html/r1-tablet-drawing.html), [R10](../screens/html/r10-tablet-upright.html), [S2](../screens/html/s2-phone-drawing.html)

- Two fingers move, zoom and turn the canvas. On a computer, Space and drag moves it, and Ctrl or ⌘ with the wheel zooms.
- Zoom redraws visible marks at the display density within a six megapixel preview budget. Flood fills retain the full page so a fill that starts offscreen still reaches the viewport. Imported pictures keep their original detail.
- Zoom goes from 10% to 800%. Tapping the number goes back to 100%. Fit canvas shows all of it.
- Full screen hides the bars and frame strip. Its own button or Escape brings it back.
- Flip view mirrors the screen to check a drawing. It never changes the drawing.
- Opening a canvas goes back to the last view.
- Pen strokes always draw. With Draw with the pen only on, fingers move the canvas. A resting palm must not leave marks.

While a pen is down, ignore resting fingers. Finger drawing can be switched off to pan with one finger. A pinch keeps the point under a stationary finger fixed. Pressing the exposed page beside a tablet panel starts drawing immediately. Escape dismisses the panel.

Handwriting uses `src/browser`. The layered editor uses the same gesture conventions and previews ordinary ink over a cached frame. Both editors save a completed stroke as one undoable edit.

### 6.6 Tools and their options

Screens: [M](../screens/html/m-menu-of-each-tool.html), [A](../screens/html/a-drawing.html), [A2](../screens/html/a2-size-and-opacity.html), [R19](../screens/html/r19-tablet-size-and-opacity.html), [S20](../screens/html/s20-phone-size-and-opacity.html), [O17](../screens/html/o17-diagrams-shapes-open.html), [O18](../screens/html/o18-sketching-brush-open.html), [O20](../screens/html/o20-painting-brush-open.html), [O21](../screens/html/o21-minimal-pen-open.html), [R37](../screens/html/r37-tablet-diagrams-shapes-open.html), [S42](../screens/html/s42-phone-diagrams-shapes-open.html), [O22](../screens/html/o22-settings-of-each-shape.html)

| Tool | In its menu |
| --- | --- |
| Brush | Ink pen, Pencil, Watercolour, All brushes, size, opacity |
| Pen, in Minimal | Size, opacity |
| Eraser | Hard edge, Soft edge, Whole strokes, size. Strength for the two edges |
| Select | See 6.11 |
| Shapes | Line, Rectangle, Ellipse, Line by points, size, opacity. Outline and Fill for Rectangle and Ellipse |
| Fill | Flat colour, Straight gradient, Round gradient, Fill a drawn area, Look at all layers |
| Text | Font, size, Bold, Italic, Underline, Turn into drawing |
| Annotate | See 6.14 |

Some choices have settings of their own. They open under the choice and close when another is chosen. Each choice remembers its own. **Proposed:** which settings each one has.

| Choice | Its own settings | Engine |
| --- | --- | --- |
| Shapes, Line | Arrow at the start, Arrow at the end | One arrow is ready, both ends are missing |
| Shapes, Rectangle | Keep square, Round corners | Keep square is ready, Round corners is missing |
| Shapes, Ellipse | Keep round | Ready |
| Shapes, Line by points | Curved, Join the ends | Joining is ready, Curved is missing |
| Eraser, Soft edge | Softness | Missing |
| Fill, Flat colour | Match similar colours | Ready |
| Fill, Straight or Round gradient | The colours of the gradient | Ready |
| Select, Similar colour | How similar | Ready |
| Annotate, Arrow | Arrow at the start, Arrow at the end | As Line |
| Annotate, Number | Next number | Belongs to the app |
| Annotate, Box | Round corners | Missing |
| Annotate, Scale bar | Real length | Belongs to the app |

- Pressing a tool chooses it and opens its menu. Pressing it again closes the menu, and so does starting to draw.
- All brushes opens Brushes (6.7). Colour opens Colour.
- Outline draws the edge of a shape with the current brush. Fill paints the inside. At least one stays on. **Proposed**
- Each tool remembers its last size, opacity and options.
- Size and opacity is one button beside Colour. It shows a short stroke as thick as the tool in use.
- Its panel shows a real stroke, then Size and Opacity as flat sliders. The stroke changes while a slider moves. The next stroke on the canvas uses the new values.
- Pressing the page beside the panel starts drawing at once, as with other panels on a tablet (6.5).
- The button is off for tools with no size, such as Select. **Proposed**
- Text stays editable until Turn into drawing. That can be undone.
- On a hidden or locked layer, tools don't draw. **Proposed:** the layer's eye or padlock blinks once and a short message says why.

Engine: ready. `strokePaths`, `makeShape`, `shapeMarks`, `makeFill`, `makeText`, `eraseStrokes`, `rasteriseSelection`.

### 6.7 Brushes

Screens: [D](../screens/html/d-brushes.html), [E1](../screens/html/e1-brush-editor-shape.html), [E2](../screens/html/e2-brush-editor-texture.html), [E3](../screens/html/e3-brush-editor-pen.html), [E4](../screens/html/e4-brush-editor-variation.html), [R4](../screens/html/r4-tablet-brushes.html), [S3](../screens/html/s3-phone-brushes.html), [R31](../screens/html/r31-tablet-brush-editor.html)

- Sets: Recent, Pencils, Pens, Markers, Paint, Airbrush, Texture, Splatter, Glow, Smudge and blend, Erasers, My brushes.
- Each brush shows a real stroke. Choosing one makes it the current brush and adds it to Recent.
- Strokes are Freehand, Steady or Tidy shapes. Freehand is the start, and keeps a line as drawn. Steady smooths it by the amount chosen. Tidy shapes turns a rough circle or box into a clean one, and is off until chosen.
- Snap angles holds straight lines to steps. **Proposed:** 15° steps.
- The editor has Shape, Texture, Pen and Variation, with a patch to try the brush on. People can add their own shape and texture from a picture.
- Changes apply at once. Reset puts a ready-made brush back. Duplicate saves a copy in My brushes.
- Brushes can be exported and imported as files. A broken file is refused with a message.

Engine: ready, with 14 drawing brushes and two erasers. Airbrush, Texture, Splatter, Glow, and Smudge and blend have one brush each so far.

### 6.8 Colour and palettes

Screens: [F1](../screens/html/f1-colour-wheel.html), [F2](../screens/html/f2-colour-sliders.html), [F3](../screens/html/f3-colour-harmony.html), [F4](../screens/html/f4-colour-palettes.html), [F5](../screens/html/f5-palette-library.html), [F6](../screens/html/f6-new-palette.html), [R5](../screens/html/r5-tablet-colour-palettes.html), [S8](../screens/html/s8-phone-colour-palettes.html), [R33](../screens/html/r33-tablet-palette-library.html)

- Four views, as tabs on every device: Wheel, Sliders (RGB, HSL, HSV), Harmony (Opposite, Split, Near, Three, Four) and Palettes. All share the hex box, new and previous colour, Random colour and Pick colour.
- Recent colours fill up as colours are used on the canvas, not while sliding through them.
- Palettes can be Favourites, Mine or All. The star adds one to Favourites.
- The library adds ready-made collections, search, a palette from a picture and import. Save a copy puts a ready-made palette in Mine, where it can be changed.
- A new palette takes colours from this drawing, recent colours, a picture, or one at a time. Dragging a dot on the picture picks another colour. Colours can be reordered and removed.
- Show on canvas turns on the colour strip.

Engine: colour maths, `harmony`, `paletteFromPixels` and `importPalette` are ready. It has four ready-made palettes. The library screen shows 41 ready-made, so the rest need choosing, with their licences checked.

### 6.9 Layers

Screens: [G](../screens/html/g-layers.html), [G2](../screens/html/g2-layers-dragging-one-into-a-group.html), [G3](../screens/html/g3-layers-several-chosen.html), [S43](../screens/html/s43-phone-layers.html), [S44](../screens/html/s44-phone-menu-of-a-layer.html), [R3](../screens/html/r3-tablet-layers.html), [H](../screens/html/h-adjust-colour.html)

- The front layer is at the top of the list. Each row has a small picture, a name and an eye. A padlock, a bent arrow and a coloured edge show locked, clipped and labelled layers.
- New strokes go on the chosen layer. A new layer goes above it.
- Drag a row to move it. The other rows open a gap where it will land. A gap inside a group is set in, so it is clear the layer joins the group. On touch, drag by the grip on the chosen row. Move in the layer menu does the same with two arrows, one place at a time.
- Groups fold. The group's eye hides everything in it without changing each layer's own eye.
- The folder button puts the chosen layers in a new group and asks for its name. The group eye changes visibility for its members. Mask selection uses the bounds of selected marks. Press again to remove the mask.
- The last row is Background. It holds the paper colour. With its eye closed the background is see-through.
- For the chosen layer: blend mode, opacity, Lock transparency (paint only where there is paint), Mask and Lock layer.
- Mask hides everything outside the current selection. Pressing it again removes the mask, and nothing is lost.
- The dots on the chosen row open its menu beside the panel, level with the row. On a phone it takes the place of the list, with a back arrow. It has Rename, Duplicate, Colour label, Move, Save as element, Export, Clip to layer below, Mask selection, Merge down, Flip across, Flip down, Clear and Delete.
- Choosing several layers shows Group, Export and Save as element at the foot, and dims the controls for one layer. **Proposed:** Shift or ⌘ and click on a computer, touch and hold on a tablet or phone.
- The only layer left can't be deleted. A locked layer refuses changes and says so.

Engine: ready. `makeLayer`, `moveLayer`, `updateGroup`, `maskSelection`, `mergeDown`. It has 16 blend modes. A group is a name on each layer, so the app must remember a hidden group apart from its layers.

### 6.10 Elements

Screens: [Y1](../screens/html/y1-save-layers-as-an-element.html), [S45](../screens/html/s45-phone-save-as-element.html), [Y2](../screens/html/y2-elements-beside-the-canvas.html), [Y3](../screens/html/y3-elements-library.html), [R14](../screens/html/r14-tablet-elements.html), [S18](../screens/html/s18-phone-elements.html)

- An element is a drawing kept for use again, such as a cell, an arrow or a scale bar.
- Save one from chosen layers or from a selection. It opens inside the Layers panel, not in a window: the back arrow returns to the list and saves nothing. Give it a name and a collection. Keep its layers starts on. Save element opens the Elements tab.
- The Elements tab beside Layers has search, collections and pictures. Tap one to put it in the middle of the view, or drag it to a place.
- A placed element can be flipped, turned, recoloured, duplicated or deleted. Split into layers puts its layers back in the list.
- The library in the gallery shows where each element is used, and can edit, export or place it. Collections can be shared as one file.
- The library has the same list, details, quick view and bin as the gallery (6.1): [AA3](../screens/html/aa3-elements-as-a-list-details-open.html), [AA4](../screens/html/aa4-quick-view-of-an-element.html), [R42](../screens/html/r42-tablet-elements-as-a-list-details-open.html), [R43](../screens/html/r43-tablet-quick-view-of-an-element.html), [S36](../screens/html/s36-phone-elements-as-a-list.html), [S37](../screens/html/s37-phone-element-details.html), [S38](../screens/html/s38-phone-quick-view-of-an-element.html). Double-click or Enter edits the element.
- In the Elements tab beside a canvas, a click or tap still places the element.
- Moving an element to the bin leaves copies already placed on canvases as they are.

Engine: `saveElement` and `placeElement` are ready. Recolouring and the list of where an element is used belong to the app. That means keeping the element's id on each placed copy.

### 6.11 Selecting

Screens: [I](../screens/html/i-select-and-transform.html), [M](../screens/html/m-menu-of-each-tool.html)

- Select with Rectangle, Ellipse, Draw around, Point by point or Similar colour. Add to selection, Take from selection and Invert selection change it.
- A selection shows a dashed edge with handles. Drag inside to move, a corner to resize, the round handle to turn. Shift keeps the shape or 15° steps.
- Options are Flip across, Flip down, Distort, Crop canvas to this, Duplicate, Cut, Delete and Done.
- Arrow keys move by 1 px, or 10 px with Shift. Escape lets go of the selection.
- An empty selection hides the options.

Engine: `select`, `transform`, `editSelection` and `cropToSelection` are ready. It selects whole marks, so cutting through the middle of a stroke is not possible. Distort is missing (decision 4).

### 6.12 Guides

Screens: [K](../screens/html/k-perspective-and-rulers.html), [J](../screens/html/j-symmetry.html)

- Rulers: Straight, Curved, French curve and Ellipse. Strokes near a ruler follow its edge.
- Perspective: one, two or three points, or fisheye. Points can sit outside the canvas. Options are snap, lock, hide, density and strength.
- Symmetry: across, down, both ways, any angle, or radial with 2 to 64 sectors. Options are lock, stop strokes at the line, and hide.
- One guide is on at a time. Guides are saved with the canvas and never appear in exports.

Engine: ready. `project`, `perspectiveGrid`, `symmetries`. The drawing document has no place for guides yet, so the app keeps them beside it.

### 6.13 Adjust colour

Screens: [H](../screens/html/h-adjust-colour.html)

- Changes the layer, the selection or everything: hue, saturation, lightness, brightness, contrast, colour balance for shadows, midtones and highlights, blur, sharpen, greyscale and invert.
- The canvas changes while sliding. Hold the before button to compare. Apply makes one undo step, the X puts everything back.

Engine: ready. A layer keeps its adjustment as a setting, so it can be changed later. A changed selection becomes a picture.

### 6.14 Pictures: trace, annotate, scan

Screens: [T1](../screens/html/t1-add-picture.html), [T2](../screens/html/t2-trace-over-a-picture.html), [T3](../screens/html/t3-annotate-a-picture.html), [T4](../screens/html/t4-annotate-by-hand.html), [S4](../screens/html/s4-phone-scan-a-sketch.html), [S9](../screens/html/s9-phone-trace.html), [S10](../screens/html/s10-phone-annotate.html), [S14](../screens/html/s14-phone-annotate-by-hand.html), [R6](../screens/html/r6-tablet-trace.html), [R7](../screens/html/r7-tablet-annotate.html), [R11](../screens/html/r11-tablet-annotate-by-hand.html)

- Pictures come from Files, Photos, Camera, Scan a sketch, Clipboard or Another canvas. Pasting and dropping also work.
- The choice decides the starting settings:

| Use it to | Strength | Locked | In exports |
| --- | --- | --- | --- |
| Trace | 36% | Yes | No |
| Annotate | 100% | Yes | Yes |
| Just add it | 100% | No | Yes |

- While tracing, a bar has hide, strength, lock, black and white, and move or turn.
- Annotate joins the tool bar once a canvas has a picture. It has Freehand, Label, Arrow, Number, Box, Highlight and Scale bar. Freehand comes first and is kept exactly as drawn.
- Number counts up by itself. Deleting one leaves the others as they are. **Proposed:** the number can be changed by hand.
- Scale bar asks for its real length and unit once for each picture, then keeps the proportion when it is resized.
- One button hides and shows all annotations. They sit on their own layer.
- Scanning finds nothing by itself. The person drags four corners to the page, then chooses Whiten paper and black and white. The corners must make a shape with no crossed sides.

Engine: `addPicture`, `annotate` and `scanSketch` are ready. Finding the real length for a scale bar belongs to the app. HEIC photos from iPhones may need changing to another type first.

### 6.15 Flipbook

Screens: [L](../screens/html/l-flipbook.html)

- A strip along the bottom shows every frame. Play, First frame, Last frame, Loop and speed from 1 to 30 frames a second.
- New, duplicate and delete frames. Drag to reorder, or use the keyboard. Bring in a set of pictures as frames.
- Show frames before and after draws the neighbours faintly while drawing. They never export.
- Foreground and Background rows hold drawings that stay on every frame.
- Playing stops on the frame it has reached. The last frame left can't be deleted.

Engine: frames, playing, faint neighbours and video are ready. Shared foreground and background rows are not: each frame has its own layers.

### 6.16 Time-lapse

Screens: [S5](../screens/html/s5-phone-time-lapse.html)

- Records drawing steps while a canvas is open. Keep recording turns it off for that canvas.
- Play it back at 15, 30 or 60 seconds, or in real time. Keep whole canvas in view ignores the zooming.
- Shows the time spent drawing. Export video makes a file, Share sends it, and a long one shows progress with a Cancel button.

Engine: `recordTimeLapse` and `exportVideo` work, with up to 600 steps held in memory. The app must save the recording with the canvas. See decision 5 for the file type.

### 6.17 Export

Screens: [N](../screens/html/n-export.html), [N2](../screens/html/n2-export-not-enough-space.html), [Y4](../screens/html/y4-export-chosen-layers.html), [R32](../screens/html/r32-tablet-export.html)

| Type | Good for |
| --- | --- |
| Paper file | Backup, and moving to another device. Keeps everything |
| PNG | Clear background |
| JPEG | Smaller picture |
| PSD, TIFF | Layers for other apps |
| PDF | One page or all frames |
| BMP | Older programs |

- Export the whole drawing, chosen layers or the selection, at 1×, 2× or 3×. The window shows the size in pixels.
- Traced pictures are left out unless that switch is off.
- Export layers saves one picture for each layer or all in one. File names come from layer names: Pencil guides becomes `pencil-guides.png`. Two layers with the same name get a number.
- Trim empty edges cuts to the drawing. Save to Elements too keeps a copy in the library.
- Share opens the device's share sheet where there is one.
- If it fails, the window stays open, says why at the left of the foot, and the black button becomes Try again.

Engine: ready. `exportDrawing`, `exportLayers`. It can also write SVG, as a picture inside an SVG file, not as shapes. No screen offers it, so leave it out or say so plainly.

### 6.18 Focus

Screens: [V1](../screens/html/v1-start-focus.html), [V2](../screens/html/v2-focus-on.html), [V3](../screens/html/v3-focus-time-is-up.html), [R9](../screens/html/r9-tablet-focus-on.html), [S13](../screens/html/s13-phone-focus-on.html)

- Set one thing to draw and a time: 15, 25 or 45 minutes, or No limit. Choose which tools stay.
- Everything else leaves the screen. Other layers can fade. A thin line shows the time, with no numbers.
- When time is up, a card says "25 minutes done" with 10 more min and Take a break. The X ends the session. The current stroke finishes first.
- The note "Start here next time" shows when the canvas is next opened. **Proposed:** once, at the top, until it is closed.
- Leaving early is one tap. It asks nothing and counts nothing.
- The clock keeps right if the device sleeps.

Engine: not needed. Layer fading is a view setting, so it never reaches the file.

### 6.19 Buttons, menus and layouts

Screens: [O2](../screens/html/o2-settings-buttons.html), [O3](../screens/html/o3-settings-quick-menu.html), [O4](../screens/html/o4-settings-layer-menu.html), [O5](../screens/html/o5-arrange-buttons.html), [O6](../screens/html/o6-more-menu.html), [O7](../screens/html/o7-settings-layouts.html), [O8](../screens/html/o8-painting-layout-in-use.html), [O9](../screens/html/o9-left-hand-sides-swapped.html), [O10](../screens/html/o10-minimal-layout-in-use.html), [R20](../screens/html/r20-tablet-minimal-layout.html), [R21](../screens/html/r21-tablet-minimal-pen-open.html), [R22](../screens/html/r22-tablet-minimal-more-menu.html), [S21](../screens/html/s21-phone-minimal-layout.html), [S6](../screens/html/s6-phone-arrange-buttons.html), [S7](../screens/html/s7-phone-layouts.html), [R8](../screens/html/r8-tablet-settings-layouts.html), [R25](../screens/html/r25-tablet-settings-buttons.html), [R26](../screens/html/r26-tablet-settings-quick-menu.html), [R27](../screens/html/r27-tablet-settings-layer-menu.html)

- Four bars can move or hide: Drawing tools, Top bar, Zoom, Colour strip. Size and opacity is a button on Drawing tools. Three menus can change: Quick menu, Layer menu, More menu.
- Reset sits beside the name of the bar or menu it resets.
- For a bar: position, button size (Small, Medium, Large), names under buttons, hide while drawing, and which buttons it has, in what order.
- The quick menu has 4, 6 or 8 spots around the current colour. It opens with the pen button or touch and hold.
- The layer menu can show or hide icons and shortcuts, and drop items.
- Layouts is a page under Buttons in Settings. The More menu goes straight to it.
- Arrange buttons does the same by dragging on the drawing screen. Phones use a list.
- Settings can always be reached from the More menu. It can't be removed.
- Drawing hand mirrors any layout: the tools, zoom and side panels swap sides. The top row stays.
- Ready-made layouts can't be overwritten. Changing one makes a copy when it is saved.

| Layout | Where things sit |
| --- | --- |
| Standard | Tools at the bottom, zoom bottom right |
| Tracing | As Standard, ready for picture options above the tools |
| Minimal | The page fills the window. One short bar at the bottom: Pen, Eraser, Colour, Undo. Back and More sit in the top corners |
| Sketching | Brush, Smudge, Eraser, Select, Colour, Size and opacity, Undo and Redo in a column on the left. Guides, Layers, Export and More at the top |
| Painting | Brush, Smudge, Eraser, Fill, Pick colour, Select, Size and opacity, Undo and Redo on the right, colour strip at the bottom. Adjust, Layers, Export and More at the top |
| Diagrams | Select, Shapes, Text, Elements, Fill, Brush, Eraser, Size and opacity, Undo and Redo in a row under the top bar, colour strip at the bottom, zoom bottom right |

On a tablet the tools always sit in the left column.

**Menu levels.** **Proposed.** [O11](../screens/html/o11-menu-levels-computer-and-tablet.html) lists every button for computers and tablets, [O12](../screens/html/o12-menu-levels-phone.html) for phones.

1. **On screen.** The layout chooses these buttons, such as [O14](../screens/html/o14-sketching-layout-in-use.html).
2. **Press a button.** Its menu opens from the tools towards the drawing, so the layout decides where. Settings of one choice, such as Round corners for Rectangle, open under it ([O22](../screens/html/o22-settings-of-each-shape.html)). The menu is the same in every layout but Minimal, which shows fewer settings: [O18](../screens/html/o18-sketching-brush-open.html), [O17](../screens/html/o17-diagrams-shapes-open.html), [O20](../screens/html/o20-painting-brush-open.html), [O21](../screens/html/o21-minimal-pen-open.html).
3. **More.** Buttons the layout leaves out come first, as icons with their names, in their usual order. The rows below them never change: [O13](../screens/html/o13-minimal-more-menu.html), [O15](../screens/html/o15-sketching-more-menu.html), [O16](../screens/html/o16-painting-more-menu.html), [R35](../screens/html/r35-tablet-sketching-more-menu.html), [R36](../screens/html/r36-tablet-painting-more-menu.html), [S26](../screens/html/s26-phone-minimal-more-menu.html), [S28](../screens/html/s28-phone-sketching-more-menu.html), [S30](../screens/html/s30-phone-painting-more-menu.html).

- A layout that leaves nothing out has no icons in More: Standard, Tracing and Diagrams on computers and tablets.
- A tool picked from More joins the bar until another tool is chosen: [O19](../screens/html/o19-minimal-shapes-picked-from-more.html).
- Without the zoom bar, More has Fit canvas on computers. Tablets and phones zoom with two fingers.
- Smudge is also in Brushes and Pick colour in Colour, so they are never repeated as icons in More. Annotate appears once the canvas has a picture.
- With a colour strip there is no Colour button. The last button on the strip opens Colour.
- Phones have one step more. In Standard, Tracing and Diagrams, More tools on the bar holds the other drawing tools: [S32](../screens/html/s32-phone-diagrams-more-tools-open.html). Sketching and Painting put them in More: [S27](../screens/html/s27-phone-sketching-layout.html), [S29](../screens/html/s29-phone-painting-layout.html), [S31](../screens/html/s31-phone-diagrams-layout.html). Tablet Diagrams is [R37](../screens/html/r37-tablet-diagrams-shapes-open.html).
- Inside Writer, Minimal has the same four buttons: [Q2](../screens/html/q2-inside-writer-minimal.html). The page menu starts with Select, Redo, Fit writing, Choose photos, Take photo and Blank page as icons. Layouts and Open in Paper are rows below: [Q3](../screens/html/q3-inside-writer-minimal-more-menu.html).

**Minimal**

- It has no title bar, no zoom bar and no frame around the page. The title can be changed from the More menu.
- The pen menu has only Size and Opacity: [O21](../screens/html/o21-minimal-pen-open.html), [R21](../screens/html/r21-tablet-minimal-pen-open.html). Other brushes are under Brush in the More menu. **Proposed**
- Everything else is in the More menu: hidden tools first, as icons with names, then the usual rows.
- Fingers still move and zoom. Undo and redo also work with two and three fingers.
- Another layout can be chosen from the More menu at any time.

Engine: not needed. Check an imported layout like any other file, and ignore buttons this version doesn't know.

### 6.20 Settings

Screens: [O](../screens/html/o-settings-pen-and-touch.html), [X8](../screens/html/x8-settings-canvas.html), [O2](../screens/html/o2-settings-buttons.html), [R24](../screens/html/r24-tablet-settings-canvas.html), [R28](../screens/html/r28-tablet-settings-pen-and-touch.html), [R29](../screens/html/r29-tablet-settings-upright.html), [S23](../screens/html/s23-phone-settings.html), [S24](../screens/html/s24-phone-settings-canvas.html), [S25](../screens/html/s25-phone-settings-pen-and-touch.html)

A page of its own on every device, with the sections in groups: Drawing (Canvas, Buttons, Pen and touch), App (Appearance, Shortcuts), Your work (Backups, Storage). The gear and the More menu open Canvas first. Phones have no Shortcuts, and Arrange buttons takes the place of Buttons.

| Page | Holds |
| --- | --- |
| Canvas | Paper for new canvases |
| Buttons | The bars, Quick menu, Layer menu and Layouts: 6.19 |
| Pen and touch | Draw with the pen only, Show brush outline, and what each gesture does: two-finger tap, three-finger tap, touch and hold, pen double tap, pen button |
| Appearance | **Proposed, not drawn:** Light, Dark or Match the device. Less movement |
| Shortcuts | **Proposed, not drawn:** the table below, each one changeable. A clash names the action that already uses it |
| Backups | **Proposed, not drawn:** Save everything to one file, Bring back from a file, date of the last backup. Bringing back adds and never overwrites |
| Storage | Days before the bin clears, 30 to start with, and Empty bin. **Proposed, not drawn:** space used, the largest canvases, recordings that can be deleted |

**Proposed shortcuts.** On Windows and Linux, use Ctrl for ⌘. Drawn on screens already: ⌘K, ⌘J, ⌘E.

| Keys | Action | Keys | Action |
| --- | --- | --- | --- |
| B, E, S, U, G, T | Brush, Eraser, Select, Shapes, Fill, Text | ⌘Z, ⇧⌘Z | Undo, Redo |
| I | Pick colour | ⌘J | Duplicate layer |
| [ and ] | Smaller, larger | ⌘E | Merge down |
| 1 to 9, 0 | Opacity 10% to 90%, 100% | ⌘K | Search |
| Space and drag | Move canvas | ⌘0, ⌘1 | Fit canvas, 100% |
| F | Full screen | Escape | Close panel, let go of selection |
| Space, in the gallery | Quick view | Enter, in the gallery | Open |
| Arrow keys, in the gallery | Previous, next | Delete, in the gallery | Move to bin |

Single letters do nothing while someone is typing.

## 7. Devices

| | Computer | Tablet | Phone |
| --- | --- | --- | --- |
| Screens drawn at | 1440 × 880 | 1194 × 834, and upright | 390 × 844 |
| Tools | Icon bar along the bottom | One column on the left, with the size and opacity button in it. It moves to the right when Drawing hand is Left | Bar at the bottom: Brush, Eraser, More tools, Colour, Size and opacity, Undo, Redo. Guides, Layers and More are in the top row |
| Panels | Top controls share a side panel. Tool pickers open above the bar | Top controls share a side panel. Tool pickers open beside the column | Sheets that rise from the bottom. Guides and Size and opacity sit above the tools |
| Targets | 28 px | 44 px | 44 px |
| Turning the device | Not needed | Tools keep their side | Upright only. **Proposed** |

Under 640 px wide use the phone layout. Use tablet controls on touch screens from 640 to 1440 px wide, including large landscape tablets.

## 8. Build order

**Proposed.** Each step is usable by itself.

1. **Draw and keep.** Canvas, tools, brushes, colour, undo, saving, a plain gallery (6.1, 6.4 to 6.8).
2. **Layers.** Panel, groups, masks, selecting, adjust, export (6.9, 6.11, 6.13, 6.17).
3. **Find and start.** Search, tags, first open, templates, paper (6.2 to 6.4).
4. **Pictures.** Trace, annotate, scan (6.14).
5. **Reuse.** Elements, palette library (6.8, 6.10).
6. **Make it yours.** Layouts, menus, the rest of Settings (6.19, 6.20).
7. **Time.** Flipbook, time-lapse, focus, guides (6.12, 6.15, 6.16, 6.18).

## 9. When a feature is done

- It matches its screens on computer, tablet and phone, in light and dark.
- It works with keyboard, mouse, touch and pen, wherever that makes sense.
- Its empty, busy and failed states exist and have stories.
- Closing and opening the app loses nothing.
- Its story has moved from Parts to build to Drawing app, and `npm run check` passes.
