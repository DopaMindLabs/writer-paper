import type { Meta, StoryObj } from '@storybook/react-vite';
import { asDrawn, Screen } from './screen.fixture';

const meta = {
  title: 'Screens/Starting and paper',
  component: Screen,
  parameters: asDrawn('The app opens ready to draw. Paper is a setting that can change at any time, not a template.'),
} satisfies Meta<typeof Screen>;
export default meta;
type Story = StoryObj<typeof meta>;

export const FirstOpen: Story = { name: 'X1 · First open, draw straight away', args: { screen: 'x1-first-open-draw-straight-away' } };
export const BlankCanvas: Story = { name: 'X2 · New canvas, opens with a squiggle', args: { screen: 'x2-new-canvas-opens-with-a-squiggle' } };
export const SquiggleDone: Story = { name: 'X3 · Same squiggle, five minutes later', args: { screen: 'x3-same-squiggle-five-minutes-later' } };
export const WarmUp: Story = { name: 'X4 · Warm up', args: { screen: 'x4-warm-up' } };
export const NewCanvas: Story = { name: 'C · New canvas', args: { screen: 'c-new-canvas' } };
export const Templates: Story = { name: 'X5 · Templates', args: { screen: 'x5-templates' } };
export const PaperSwitch: Story = { name: 'X6 · Paper, switched while drawing', args: { screen: 'x6-paper-switched-while-drawing' } };
export const PaperZoom: Story = { name: 'X7 · Zoomed in, paper scales with drawing', args: { screen: 'x7-zoomed-in-paper-scales-with-drawing' } };
export const PaperPref: Story = { name: 'X8 · Preferences, paper', args: { screen: 'x8-preferences-paper' } };
