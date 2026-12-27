import type { Meta, StoryObj } from '@storybook/react-vite';
import { asDrawn, Screen } from './screen.fixture';

const meta = {
  title: 'Screens/Brushes and colour',
  component: Screen,
  parameters: asDrawn('Brushes, the brush editor, colour and saved palettes.'),
} satisfies Meta<typeof Screen>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Brushes: Story = { name: 'D · Brushes', args: { screen: 'd-brushes' } };
export const BrushEditor: Story = { name: 'E1 · Brush editor, shape', args: { screen: 'e1-brush-editor-shape' } };
export const BrushTexture: Story = { name: 'E2 · Brush editor, texture', args: { screen: 'e2-brush-editor-texture' } };
export const BrushPen: Story = { name: 'E3 · Brush editor, pen', args: { screen: 'e3-brush-editor-pen' } };
export const BrushVariation: Story = { name: 'E4 · Brush editor, variation', args: { screen: 'e4-brush-editor-variation' } };
export const Colour: Story = { name: 'F1 · Colour, wheel', args: { screen: 'f1-colour-wheel' } };
export const ColourSliders: Story = { name: 'F2 · Colour, sliders', args: { screen: 'f2-colour-sliders' } };
export const ColourHarmony: Story = { name: 'F3 · Colour, harmony', args: { screen: 'f3-colour-harmony' } };
export const ColourPalettes: Story = { name: 'F4 · Colour, palettes', args: { screen: 'f4-colour-palettes' } };
export const PaletteLibrary: Story = { name: 'F5 · Palette library', args: { screen: 'f5-palette-library' } };
export const SavePalette: Story = { name: 'F6 · New palette', args: { screen: 'f6-new-palette' } };
