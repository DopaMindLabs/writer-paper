import type { Meta, StoryObj } from '@storybook/react-vite';
import { asDrawn, Screen } from './screen.fixture';

const meta = {
  title: 'Screens/Tablet',
  component: Screen,
  parameters: asDrawn('Tools stay in one column on the left, or on the right when Drawing hand is Left. Every target is 44 px.'),
} satisfies Meta<typeof Screen>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Drawing: Story = { name: 'R1 · Drawing', args: { screen: 'r1-tablet-drawing' } };
export const Gallery: Story = { name: 'R2 · Gallery', args: { screen: 'r2-tablet-gallery' } };
export const Layers: Story = { name: 'R3 · Layers', args: { screen: 'r3-tablet-layers' } };
export const Brushes: Story = { name: 'R4 · Brushes', args: { screen: 'r4-tablet-brushes' } };
export const Palettes: Story = { name: 'R5 · Colour palettes', args: { screen: 'r5-tablet-colour-palettes' } };
export const Trace: Story = { name: 'R6 · Trace', args: { screen: 'r6-tablet-trace' } };
export const Annotate: Story = { name: 'R7 · Annotate', args: { screen: 'r7-tablet-annotate' } };
export const AnnotateHand: Story = { name: 'R11 · Annotate by hand', args: { screen: 'r11-tablet-annotate-by-hand' } };
export const Layouts: Story = { name: 'R8 · Layouts', args: { screen: 'r8-tablet-layouts' } };
export const Focus: Story = { name: 'R9 · Focus on', args: { screen: 'r9-tablet-focus-on' } };
export const Search: Story = { name: 'R12 · Search', args: { screen: 'r12-tablet-search' } };
export const Blank: Story = { name: 'R13 · New canvas', args: { screen: 'r13-tablet-new-canvas' } };
export const Elements: Story = { name: 'R14 · Elements', args: { screen: 'r14-tablet-elements' } };
export const First: Story = { name: 'R16 · First open', args: { screen: 'r16-tablet-first-open' } };
export const Paper: Story = { name: 'R17 · Paper', args: { screen: 'r17-tablet-paper' } };
export const More: Story = { name: 'R18 · More menu', args: { screen: 'r18-tablet-more-menu' } };
export const Upright: Story = { name: 'R10 · Upright', args: { screen: 'r10-tablet-upright' } };
export const SizePanel: Story = { name: 'R19 · Size and opacity', args: { screen: 'r19-tablet-size-and-opacity' } };
export const Minimal: Story = { name: 'R20 · Minimal layout', args: { screen: 'r20-tablet-minimal-layout' } };
export const MinimalPen: Story = { name: 'R21 · Minimal, pen pressed again', args: { screen: 'r21-tablet-minimal-pen-pressed-again' } };
export const MinimalMore: Story = { name: 'R22 · Minimal, More menu', args: { screen: 'r22-tablet-minimal-more-menu' } };
export const SaveFailed: Story = { name: 'R23 · A change could not be saved', args: { screen: 'r23-tablet-a-change-could-not-be-saved' } };
export const Preferences: Story = { name: 'R24 · Preferences', args: { screen: 'r24-tablet-preferences' } };
export const Buttons: Story = { name: 'R25 · Preferences, buttons', args: { screen: 'r25-tablet-preferences-buttons' } };
export const QuickMenu: Story = { name: 'R26 · Preferences, quick menu', args: { screen: 'r26-tablet-preferences-quick-menu' } };
export const LayerMenu: Story = { name: 'R27 · Preferences, layer menu', args: { screen: 'r27-tablet-preferences-layer-menu' } };
export const Pen: Story = { name: 'R28 · Preferences, pen and touch', args: { screen: 'r28-tablet-preferences-pen-and-touch' } };
export const PreferencesUpright: Story = { name: 'R29 · Preferences, upright', args: { screen: 'r29-tablet-preferences-upright' } };
export const Size: Story = { name: 'R30 · New canvas, size', args: { screen: 'r30-tablet-new-canvas-size' } };
export const BrushEditor: Story = { name: 'R31 · Brush editor', args: { screen: 'r31-tablet-brush-editor' } };
export const Export: Story = { name: 'R32 · Export', args: { screen: 'r32-tablet-export' } };
export const Library: Story = { name: 'R33 · Palette library', args: { screen: 'r33-tablet-palette-library' } };
export const Templates: Story = { name: 'R34 · Templates', args: { screen: 'r34-tablet-templates' } };
