# Design guide

How the standalone Paper app looks and behaves, in numbers you can build from. What each feature does is in the [functional spec](./functional-spec.md).

The 182 screens in `src/app/storybook/screens/html` are the visual reference.
Compare them with **Drawing app** in Storybook to check individual React
controls in `src/features`. **Sketchbook → Drawing** uses the same controls
with the editor and an in-memory gallery. Make changes to the shared React
components and check both stories against the corresponding screen.

The tablet toolbar uses the 54 px icon column shown in R1. The column
stays opposite the drawing hand. Brush previews use the grid in R4.
The top bar stays usable when a panel is open. In the live editor,
Guides, Adjust, Layers and More share a side column attached to the top bar.
The canvas and its controls fit in the remaining space.

## 1. The idea

Give the drawing the strongest colours. Use quiet neutral controls with a clear active state.

1. **One job at a time.** One panel open. At most two bars at the bottom: the tools, and options for the tool in use.
2. **One thin line.** Never two lines side by side, never a box inside a box.
3. **Black means chosen.** Grey means not chosen.
4. **Same thing, same place.** The top bar and the More menu keep their order on every device.
5. **No notes on the screen.** No "Grid: on", no hints, no counters while drawing. If a button needs a sentence to explain it, change the button.
6. **Silent when all is well.** Saving never says so. Words appear only when a person has to know or do something.

## 2. Colour

| Use | HTML | React | Light | Dark |
| --- | --- | --- | --- | --- |
| Page, bars, panels | `--paper` | `bg-paper` | `#ffffff` | `#111111` |
| Side lists | `--paper-2` | `bg-paper-2` | `#fafafa` | `#1a1a1a` |
| Behind the canvas | `--desk` | `--desk` | `#f4f4f4` | `#0a0a0a` |
| Chosen row in a list | `--rule-s` | `--chosen` | `#f0f0f0` | `#1f1f1f` |
| Lines | `--rule` | `border-rule` | `#e5e5e5` | `#2c2c2c` |
| Icons, captions | `--ink-3` | `text-ink-3` | `#737373` | `#9a9a9a` |
| Body text | `--ink-2` | `text-ink-2` | `#404040` | `#c8c8c8` |
| Main text, chosen button | `--ink` | `text-ink` | `#111111` | `#f5f5f5` |
| Icon of a failure in a window | `--warn` | `Surface.scss` | `#e65c00` | `#e65c00` |

- `src/shared/components/Surface.scss` uses Writer UI’s Sass maps for light and dark colours. The same rules apply in the app and Storybook. Keep Tailwind directives in `src/app/styles/index.css`.
- The canvas starts white in both themes. Dark changes the app, never the drawing.
- `--ink-3` on `--desk` falls just short of the contrast text needs. Put captions on `--paper`, or use `--ink-2`.
- No brown or beige backgrounds.
- Pictures, the welcome butterfly and colour swatches carry their own colours. The other colours are the red and blue of a notice, from the design system, and the orange icon of a failure in a window. There is no green for done.

### The welcome butterfly

The first drawing people see is a butterfly in pastel pink, white and blue, like soft watercolour. See [X1](../screens/html/x1-first-open-draw-straight-away.html), [R16](../screens/html/r16-tablet-first-open.html) and [S16](../screens/html/s16-phone-first-open.html). The drawings are `butterfly-half.svg`, with the other half in dots, and `butterfly.svg`, whole, both in `src/app/storybook/screens/images`.

| Part | Colours |
| --- | --- |
| Front wings, from the top edge down | `#ff9dc3`, `#ffc3da`, `#ffe1ec`, `#efd2f0` |
| Back wings, from the front wing down | `#c9bdf0`, `#b4c8f7`, `#93d0fa`, `#7cc3f5` |
| Glow in the middle of each wing | White, fading to nothing |
| Next to the body | Lilac, `#a9a2ea` and `#8089da`, fading to nothing |
| Body, from the head down | `#e795c2`, `#a79be2`, `#7f8fdc`, `#8fc0f3` |
| Antennae | `#ee93b7` |
| Dots to follow | `#8c8c8c` |

- The running app still opens on a garden butterfly. See section 3 of the [functional spec](./functional-spec.md).
- No outlines, and no black or navy. The colour itself makes the edge of the wing.
- Colours melt into each other. No hard steps between pink, white, lilac and blue.
- Veins are thin and nearly the colour of the wing: `#e873a6` at 34% on the front wings, `#5f9fe0` at 38% on the back ones.
- Four soft white spots sit near the tip of each front wing. The back wings have a gently waved edge.
- Fit both wing tips on screen at every size, phones included.
- Use the same curves for the painted side and for the dots. Keep the centre of the body still when the first stroke hides the dots.

## 3. Type

| Use | Font | Computer | Tablet | Phone |
| --- | --- | --- | --- | --- |
| First open title | Source Serif 4 | 40 | 36 | 30 |
| Page title | Source Serif 4 | 24 | 24, or 22 in Settings | 18 |
| Window title | Source Serif 4 | 17 | 17 | 18 |
| Panel and canvas title | Source Serif 4 | 15 | 17 | 18 |
| Heading inside a list | Source Serif 4 | 16 | 16 | 16 |
| Buttons | Geist | 13 / 18 | 13 / 18 | 14 |
| Menu, list and Settings rows | Geist | 13 / 18 | 13 / 18, or 14 / 20 on a page | 16 / 22 |
| Captions, chips, numbers | Geist | 12 / 16 | 12 / 16 | 12 / 16 |

- Two weights only, the same as every app. 400: all titles, text, captions, and any row, tab or tile that isn't chosen. 500: buttons, the chosen row, tab or tile, and names of settings (400 on a phone).
- Don't use 300, 600 or 700 in the app itself. To make something stand out, make it larger, set it in the serif, or make the text around it greyer.
- Not covered: handwriting and number marks on a canvas, which are part of the drawing.
- Handwriting on a canvas uses Caveat, at the size the drawing sets.
- App text is never smaller than 12 px. Number marks on a picture are part of the drawing and can be.
- Sentence case everywhere: "New canvas", not "New Canvas" or "NEW CANVAS".
- Numbers that change while dragging use figures of equal width, so they don't jump.

## 4. Sizes and space

| Thing | Computer | Tablet | Phone |
| --- | --- | --- | --- |
| Icon button | 28 × 28 | 44 × 44 | 44 × 44 |
| Icon | 16 | 20 | 20 |
| Button, field | 32 high | 44 high | 44 high |
| Switch | 28 × 16 | 44 × 24 | 44 × 24 |
| Top bar | 44 high | 52 high | 52 high |
| Drawing tools | 38 high | 54 wide, as a column | 72 high, full width |
| Layers, Elements | 288 wide | 328 wide | Layers above the tools, drawing in view. Elements in a sheet |
| Colour | 328 × 480 | 400 × 522 | Sheet |
| Brushes | 720 × 458 | 760 × 546 | Sheet |
| Guides | 288 wide | 328 wide | Above the tools |
| More menu, Tags | 288 wide | 328 wide | Sheet |
| Size and opacity | 288 wide | 328 wide | Above the tools |

- Space goes in steps of 4: 4, 8, 12, 16, 24.
- On desktop and tablet the open side panel starts at the bottom edge of the top row. Use a single dividing rule and no shadow. Switching top buttons replaces the panel in place. Press the active button again or Escape to close it.
- A tablet brush or colour picker starts level with the tool column, 76 px from the edge.
- The last icon in a heading lines up with the right edge of what is below it.
- A search box is a line with a `search` icon and the words, not a box.
- A phone sheet starts with a grab handle, 36 × 4 in `#d4d4d4`.
- On phones the drawing toolbar and stroke controls each draw a single divider at the top. The row touching that divider leaves its bottom edge open.
- Buttons follow four rules. The main action is one black button, filled with `--ink`. Any other button with an icon and words has a 1 px outline in `--ink`: Arrange buttons, New palette. A button with words only is underlined, with no box, also beside a black one: Show on canvas, Empty bin, Undo. Underlined words never have an icon.
- Leave 20 px between underlined words and a black button, and 10 px between an outlined one and a black one. The black one is always last.
- An icon never has a box or an outline. An icon that sits on a picture gets a plain `--paper` ground so it stays readable.
- Corners are square. Only switches, slider knobs and colour dots are round, and the top of a phone sheet has a 16 px corner.
- Sliders lie flat, with their name on the left and their value on the right. On touch screens the slider is 44 px tall with a 14 × 30 handle.
- Lines are 1 px in `--rule`. Bars, menus and windows that float have one round them. The exception is what a tool opens (its menu, the brush library and the colour panel): no line, and a soft shadow, `0 2px 14px rgb(17 17 17 / 13%)`. Other floating panels keep the line and have `0 8px 28px rgb(17 17 17 / 9%), 0 1px 3px rgb(17 17 17 / 5%)`. **Proposed:** in high contrast the tool menus get a 1 px line too, because a shadow is too faint there.

### Tool menus

Pressing a tool opens its menu. All six are on [M](../screens/html/m-menu-of-each-tool.html).

- The menu and the tools are one box with their outer edges in line. There is no gap and no line between them.
- It opens from the tools towards the drawing: below ([O17](../screens/html/o17-diagrams-shapes-open.html)), to the right ([O18](../screens/html/o18-sketching-brush-open.html)), to the left ([O20](../screens/html/o20-painting-brush-open.html)) or above ([O21](../screens/html/o21-minimal-pen-open.html)). On a tablet it opens to the right ([R37](../screens/html/r37-tablet-diagrams-shapes-open.html)), on a phone above ([S42](../screens/html/s42-phone-diagrams-shapes-open.html)).
- The tools never move when it opens.
- Its name is at the top. Choices come first, in one column, each an icon with its name. Then switches, then sliders. 14 px of space separates the groups, not a line.
- Black marks only the tool in use. A chosen row has a 1 px black line on its left edge, weight 500 and a `#f3f3f3` fill.
- **Third level.** Settings that belong to one choice open under its row and close when another is chosen. They line up with its name, sit on `--paper-2`, and the black line runs down beside them. Settings that several choices share stay below the list. [O22](../screens/html/o22-settings-of-each-shape.html) shows it for each shape. It follows the nested row in the Design System, one level deep and no deeper.
- A choice with nothing of its own opens nothing. Minimal never shows this level.
- Beside the tools it is 240 px wide with a mouse and 288 px on a tablet. Above or below them it is as wide as the tools, and at least 240 px. Rows are 32 px high with a mouse and 44 px on touch.
- Opacity fades from see-through, shown as small checks, to the colour in use. Every opacity bar looks like this, also for a layer and for the strength of a picture being traced. Those two have no single colour, so they fade to black.
- Actions on something already selected, and the controls of a traced picture, stay a row of icons, because they are needed while drawing.

### Size and opacity

One button, not two sliders on the canvas. See [A2](../screens/html/a2-size-and-opacity.html), [R19](../screens/html/r19-tablet-size-and-opacity.html) and [S20](../screens/html/s20-phone-size-and-opacity.html).

- The button sits next to Colour and shows a short stroke as thick as the brush. It is drawn in `--ink`, or in white when its panel is open.
- The panel has three things: a real stroke in the current brush, colour, size and opacity, then Size, then Opacity.
- Size goes from thin to thick along the slider. Opacity fades into the colour in use. Both show their value, in px and %.
- It is a tool menu, with the same place, width and look. It has no close button.

## 5. Icons

Writer and Paper use [Lucide](https://lucide.dev/icons) line icons. Import them
from `@dopamindlabs/writer-ui/icons`. The table uses Lucide’s catalogue names,
so `arrow-left` is the React export `ArrowLeft`. For icon-only tools, use
`IconButton` from `@dopamindlabs/writer-ui/IconButton` with `variant="tool"` and
an accessible `label`. This also supplies the native hover title. Set `active`
for toggle buttons and `aria-expanded` for buttons that open panels. Use
`IconSource` from `@dopamindlabs/writer-ui/Icon` for props that accept a drawing.

| Where | Icons |
| --- | --- |
| Tools | Brush `brush`, Eraser `eraser`, Select `lasso`, Shapes `shapes`, Fill `paint-bucket`, Text `type`, Annotate `message-square-text`, Undo `undo-2`, Redo `redo-2`, Pick colour `pipette`, Move canvas `hand-stop` (Tabler) |
| Top bar, in this order | Back `arrow-left`, Guides `ruler`, Adjust `sliders-horizontal`, Layers `layers`, Full screen `maximize-2`, Export `share`, More `ellipsis` |
| Full screen | Leave `minimize-2` |
| Zoom | Out `minus`, In `plus`, Fit canvas `scan` |
| Layers | Show `eye`, Hidden `eye-off`, Lock `lock`, Mask `eclipse`, Clip to layer below `corner-left-down`, New group `folder-plus`, Picture as layer `image-plus`, Colour label `palette`, Save as element `blocks`, Move `arrow-up-down`, Drag to move on touch `grip-vertical`, options for one layer `ellipsis-vertical` |
| Tool options | Soft edge `circle-dashed`, Whole strokes `pen-line`, Ellipse `ellipse`, Keep square `proportions`, Look at all layers `layers`, Draw around an area `lasso`, Similar colour `wand` |
| Brushes | Steady `spline`, Tidy shapes `shapes`, Edit brush `square-pen` |
| Guides | Symmetry `asterisk`, One-point perspective `square-square`, French curve `line-squiggle` |
| Annotate | Freehand `signature`, Label `tag`, Arrow `move-up-right`, Box `square`, Highlight `highlighter`, Scale bar `ruler-dimension-line` |
| Gallery | Search `search`, one tag `tag`, choosing tags `tags`, Album `folder`, Favourite `star`, Select several `circle-check`, Sort `arrow-up-down`, Import `import`, list `list`, pictures `layout-grid`, Quick view `eye`, Bin and Move to bin `trash-2`, Albums and tags on a phone `panel-left` |
| More menu | Tags `tags`, Settings `settings`, Arrange buttons `move`, Focus `focus`, Time-lapse `clapperboard`, Flip view `carets-to-axis-dashed-vertical` |
| Minimal | Pen `pen-tool`, Pencil `pencil`, Marker `highlighter` |
| Notices | Failed `x`, Undo `info`, failed in a window `triangle-exclamation-point` |

- Move canvas is the one icon not from Lucide: `hand-stop` from [Tabler](https://tabler.io/icons/icon/hand-stop) (MIT licence), drawn at 1.5 px like the rest. Writer UI exports it as `Hand`.
- Size and opacity uses `StrokeSample` from the same icons entry point. Exclude it from the fixed Lucide stroke width so the preview follows the brush size from 1.5 to 8.5 on a 24 unit grid.
- No words or letters in icons. The only ones left are Text, Bold, Italic, Underline and the 1 of Number, because the letter is what they do. The 1 is `NumberMark` in Writer UI.
- An obvious icon beats a unique one. Two related things can share an icon: Shapes and Tidy shapes, Layers and Look at all layers. Two unrelated things on screen at once can't.
- `ellipsis` opens the menu for the page. `ellipsis-vertical` opens the menu for one row.
- `palette` means choosing a colour for a thing: a colour label, the paper or its lines. The colour in use is always a swatch, never an icon.
- `layout-grid` shows all of something: all elements, all palettes, all canvases.
- `plus` makes something new. Keeping what is there, such as Save this layout, is `bookmark-plus`.
- Give each tool icon an accessible name and a native `title`. The browser controls when its tooltip appears.
- Actions that end something keep their words: Create, Export, Apply, Use four panels.
- Reset is always the icon `rotate-ccw` beside the title of what it resets, never a word at the bottom.
- Mix icons and words in a row only when each row has both, as in a menu.

## 6. States

| State | Look |
| --- | --- |
| Normal | Grey icon, no box |
| Pointer over | Icon turns black |
| Chosen tool, or an icon button that is on | Black icon, no fill |
| Chosen chip, tick box | Black fill, white text or tick |
| Chosen picture tile | 1 px black outline, and its name in weight 500 |
| Chosen row in a list | A 1 px black bar on the left edge, weight 500, and a fill: `--rule-s` on white, `--paper` on a grey side list |
| Chosen tab | Main text, weight 500, and a 1 px black line that sits on the line of the panel. Tabs look the same in Layers, Colour and Brushes |
| Switch on | `--ink` fill, `--paper` knob at the right |
| Switch off | `--rule` fill, `--paper` knob at the left, no outline |
| Keyboard focus | 2 px outline in `--ink`, 2 px away from the edge. Underlined fields use a single 2 px line in `--ink` across the full field, including the unit. Forced colours keep the outline |
| Can't be used | Lighter, and its name still reads out |
| Busy | The button keeps its size. Its words change, such as Saving… |
| Failed | A notice, below |

### Notices

There is one kind of notice, the Toast from the Lorem ipsum design system. It looks like that system's inline banner: what happened in a few words, one underlined action under them, and a close button at the top right. It is drawn in [A3](../screens/html/a3-a-change-could-not-be-saved.html), [R23](../screens/html/r23-tablet-a-change-could-not-be-saved.html), [S22](../screens/html/s22-phone-a-change-could-not-be-saved.html) and [U4](../screens/html/u4-canvas-deleted-with-a-way-back.html). In a window, [N2](../screens/html/n2-export-not-enough-space.html), the message is a line in the foot and the action is the black button.

- **When:** something failed, or something was deleted and can come back. Never for good news such as saved, copied or exported.
- **Where:** top right, 16 px from the right and 16 px under the top row, left of an open side panel. On a phone, 12 px from each side, above the bottom bar or an open sheet.
- **Look:** 320 px wide, tinted, 3 px left edge in the status colour, no other border and no shadow. Title 13 px weight 500, words 13.5 px serif, action 12 px. On touch, 14 px text and 44 px targets.

| Notice | Icon | Background | Edge and icon | Text |
|---|---|---|---|---|
| Failed | `x` | `#fbebe7` | `#e11d2e` | `#a60321` |
| Undo | `info` | `#e7ecf4` | `#1f86d6` | `#14568f` |

- **How long:** a failure stays until it is put right. Undo stays for ten seconds. **Proposed**
- **Screen readers:** `role="alert"` for a failure, `role="status"` for Undo.

### Windows

A window opens over the drawing on a computer. On a tablet only quick questions do: Add picture, Focus, Tags, Save as element, Rename and Canvas size. On a phone those are sheets. Anything bigger is a page, below.

- The X at the top right leaves without changing anything. There is no Cancel button and no Done button. Done is only for a mode on the canvas: a selection and Arrange buttons.
- The foot has at most two buttons at the right: one black, and one outlined or underlined before it.

### Pages

**Proposed.** Settings is a page on every device, as in Writer: [X8](../screens/html/x8-settings-canvas.html), [R24](../screens/html/r24-tablet-settings-canvas.html), [S23](../screens/html/s23-phone-settings.html). On a tablet or phone, anything else with its own list of sections or big choices fills the screen too: New canvas ([R30](../screens/html/r30-tablet-new-canvas-size.html)), the brush editor ([R31](../screens/html/r31-tablet-brush-editor.html)), Export ([R32](../screens/html/r32-tablet-export.html)), the palette library ([R33](../screens/html/r33-tablet-palette-library.html)) and Templates ([R34](../screens/html/r34-tablet-templates.html)). Layouts is part of Settings, under Buttons ([O7](../screens/html/o7-settings-layouts.html), [R8](../screens/html/r8-tablet-settings-layouts.html)).

- **Settings** has a column at the left with Back, the word Settings and the sections in three groups: Drawing, App and Your work. It is 240 px wide on a computer and 216 px on a tablet, on `--paper-2`. The section title sits at the top of the content, on a line.
- Each setting is a row: its name at the left in weight 500, its control at the right, a thin line below. The last row of a group has no line. On a phone the name is 16 px, weight 400.
- **Other pages:** the top row has a back arrow, then the title, then the actions at the right: at most one black, and one outlined or underlined before it. There is no X, no foot and no drawing behind.
- Sections are a list at the left, 208 px wide, with rows 48 px high. The content sits in the middle, up to 720 px wide.
- Text is 14 px. A box to type in is 16 px, because an iPad zooms the whole page in on anything smaller.
- Held upright, the list stays and the content gets narrower: [R29](../screens/html/r29-tablet-settings-upright.html). A third column opens as its own page.
- A phone shows the list first, then one page for each row: [S23](../screens/html/s23-phone-settings.html), [S24](../screens/html/s24-phone-settings-canvas.html).
- Changes apply at once. Back goes to where the person was, with the drawing as they left it.

An empty list says what it will hold and gives one button to start. An empty canvas offers something to draw on, never a blank box with a paragraph.

## 7. Devices

| | Computer | Tablet | Phone |
| --- | --- | --- | --- |
| Example | [A](../screens/html/a-drawing.html) | [R1](../screens/html/r1-tablet-drawing.html) | [S2](../screens/html/s2-phone-drawing.html) |
| Tools | One bar centred at the bottom | One column opposite the drawing hand | One bar at the bottom |
| Size and opacity | Button beside Colour, panel above it | Button under Colour, panel beside it | Button beside Colour, panel above the bar |
| Minimal layout | [O10](../screens/html/o10-minimal-layout-in-use.html) | [R20](../screens/html/r20-tablet-minimal-layout.html) | [S21](../screens/html/s21-phone-minimal-layout.html) |
| Panels | Top controls share one side panel. Tool pickers open on the canvas side of the toolbar | The side panel meets the top row. Tool pickers open beside the column | Two kinds, below |
| Options for the tool | Beside a tool column, below a top row or above a bottom row | Bar at the bottom | Row above the tools |
| Settings, with Layouts inside | Page | Page | List, then one page for each row |
| New canvas, Export, brush editor, palette library, Templates | Window | Page | Page, or a sheet where that is what is drawn |

- On tablets, the most used controls sit under one hand and never move from screen to screen.
- The tool column starts at the same height on every tablet screen, Minimal and Focus included.
- When a layout or mode hides the top row, the buttons that stay keep the exact place they have in it. Back is always top left, More or X always top right.
- The top row reads Guides, Adjust, Layers, Full screen, Export, More. A narrow screen drops buttons but never changes the order. On a phone it is Guides, Layers, More, and the rest are at the top of the More menu, each an icon with its name under it.
- A phone has two kinds of panel. Guides and tool menus sit right above the tools with no X and no dimming, because the drawing has to stay in view: [S19](../screens/html/s19-phone-paper.html), [S20](../screens/html/s20-phone-size-and-opacity.html). Everything else that opens over the drawing is a sheet with a title, an X and the drawing dimmed behind it. Pages (section 6) replace the drawing.
- Left hand swaps the sides. The top row stays. See [O9](../screens/html/o9-left-hand-sides-swapped.html).
- Keep phone controls clear of the notch and the home bar.
- Dark has the same layout. See [P](../screens/html/p-full-screen-dark.html).
- Minimal has no top row, but its More menu opens in the same side column: [R22](../screens/html/r22-tablet-minimal-more-menu.html).

### Same as Writer

Paper and Writer are one family, so a person who knows one knows the other.

| Same in both | How |
| --- | --- |
| Fonts, greys, lines, square corners | Sections 2 to 4 |
| Back, Full screen, options for one row, failure icon | `arrow-left`, `maximize-2`, `ellipsis-vertical`, `triangle-exclamation-point` in orange |
| Settings | The same name, a full page, sections in groups at the left |
| Buttons, switches, search | Black button, a black outline for an icon with words, underlined for words only, 28 × 16 switch, search as a line |
| Phone sheets and rows | Grab handle, 16 px rows |

Different on purpose:

- **Delete** keeps `trash` in menus. Writer shows an X there. In Paper an X beside it closes the panel.
- **Saving** is silent. Writer's own header still says Saved in [Q](../screens/html/q-inside-writer.html).
- **Windows** have an X and no Cancel button.
- **Notices** float at the top right of the drawing and can be closed.

## 8. Movement

- Panels fade in within 150 ms. Sheets slide up within 200 ms. **Proposed**, as screens can't show it.
- Nothing moves while a stroke is being drawn.
- When the device asks for less movement, show things at once.

## 9. Words

- British English, short, no jargon. A button says what happens: Save this layout, Pick colour, Clear search.
- Use these names everywhere:

| Say | Not |
| --- | --- |
| Canvas | Document, file, artboard |
| Frame | Page, cel |
| Flipbook | Animation |
| Arrange buttons | Customise toolbar |
| Pick colour | Eyedropper |
| Scan a sketch | Import scan |
| Ready-made, Saved by you | Presets, Custom |
| Frames before and after | Onion skin |
| Straight gradient, Round gradient | Linear, Radial |
| See-through | Alpha, transparent |
| Export, for a file that leaves the app | Save, download |
| Save, for something kept in the app | Export, add |

- Errors say what happened, and the button says what to do: "Not enough space to export", Try again.

## 10. Access

The aim is **WCAG** (Web Content Accessibility Guidelines) 2.2, level AA.

- Text has a contrast of at least 4.5 to 1. Edges that show where a control is have 3 to 1.
- Touch targets are 44 px. With a mouse, 28 px.
- Every control has a name. Toggles say whether they are pressed.
- Tab follows the order on screen. Arrow keys move inside a group such as the tool bar.
- Escape closes the top panel. Focus goes back to the button that opened it.
- Colour is never the only sign. A chosen thing also has a fill or an outline.
- Every drag has another way: arrow keys, Move up and Move down, or a number.

## 11. From HTML to React

Each file in `src/app/storybook/screens/html` is one screen. They share `screens.css`. Each feature in `src/features` owns its React parts. Reusable Paper controls live in `src/shared/components`.

| In the HTML | React part |
| --- | --- |
| `.tk`, `.dark`, `.lg` | `Surface`, with `theme` and `touch` |
| `.g`, chosen `.g.on` | Writer UI’s `IconButton` with the tool variant |
| `.pri`, `.sec`, `.lnk` | `Action`, built with Writer UI’s `Button`. The underlined look, `.lnk`, is still to build |
| Canvas and brush previews | Writer UI’s `ButtonBase` with a Paper preview |
| Colour choices | Paper’s `Swatch` gives Writer UI’s `Swatch` one selection outline. The quick menu shows the current colour directly with Writer UI’s `Swatch` |
| Text fields and choices | Writer UI’s `TextField`, `Select` and `NativeSelect` |
| Import and Choose picture | Writer UI’s `FileInputTrigger` |
| `.chip` in a group | `Chips`, built with Writer UI’s `Chip` |
| `.bar` | `.bar`, or `Toolbar`, `OptionBar`, `ZoomBar`, `ColourStrip` |
| `.pop` as a menu | `Menu` groups Writer UI’s `MenuItem` rows and handles arrow keys |
| `.pop` as a window | `Modal`, `Window` |
| `role="alert"`, `role="status"` | `Notice` with Try again, Dismiss or Undo |
| `.pk` | `PaperPicker` |
| `.st` | `StarterStrip` |
| `.ttl`, `.t`, `.cap` | Text styles in section 3 |
| `.sw`, `role="switch"` | `SwitchRow` from Writer UI |
| `.srow`, `.sgrp` in Settings | `SettingRow` and `SettingGroup` |
| `role="slider"`, range inputs | `Slider`, including the two controls in `SizePanel` |

1. Open the screen in Storybook, under Screens. The code panel names its HTML file.
2. Look for the part under Drawing app. If it is there, use it. The functional spec lists where it still differs.
3. If not, look under Parts to build. That story shows the part alone, at its real size.
4. Build it from tokens and existing controls. Leave the inline styles and fixed positions in the HTML behind.
5. Move the story to Drawing app and delete it from Parts to build.
