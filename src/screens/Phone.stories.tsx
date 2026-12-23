import type { Meta, StoryObj } from '@storybook/react-vite';
import { asDrawn, Screen } from './screen.fixture';

const meta = {
  title: 'Screens/Phone',
  component: Screen,
  parameters: asDrawn('Tools stay at the bottom, in reach of the thumb. Panels rise as sheets.'),
} satisfies Meta<typeof Screen>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Gallery: Story = { name: 'S1 · Gallery', args: { screen: 's1-phone-gallery' } };
export const Draw: Story = { name: 'S2 · Drawing', args: { screen: 's2-phone-drawing' } };
export const Brushes: Story = { name: 'S3 · Brushes', args: { screen: 's3-phone-brushes' } };
export const Scan: Story = { name: 'S4 · Scan a sketch', args: { screen: 's4-phone-scan-a-sketch' } };
export const Timelapse: Story = { name: 'S5 · Time-lapse', args: { screen: 's5-phone-time-lapse' } };
export const Layout: Story = { name: 'S6 · Arrange buttons', args: { screen: 's6-phone-arrange-buttons' } };
export const Layouts: Story = { name: 'S7 · Layouts', args: { screen: 's7-phone-layouts' } };
export const Palettes: Story = { name: 'S8 · Colour palettes', args: { screen: 's8-phone-colour-palettes' } };
export const Trace: Story = { name: 'S9 · Trace', args: { screen: 's9-phone-trace' } };
export const Annotate: Story = { name: 'S10 · Annotate', args: { screen: 's10-phone-annotate' } };
export const AnnotateHand: Story = { name: 'S14 · Annotate by hand', args: { screen: 's14-phone-annotate-by-hand' } };
export const More: Story = { name: 'S11 · More menu', args: { screen: 's11-phone-more-menu' } };
export const Tags: Story = { name: 'S12 · Tags', args: { screen: 's12-phone-tags' } };
export const Focus: Story = { name: 'S13 · Focus on', args: { screen: 's13-phone-focus-on' } };
export const Search: Story = { name: 'S15 · Search', args: { screen: 's15-phone-search' } };
export const First: Story = { name: 'S16 · First open', args: { screen: 's16-phone-first-open' } };
export const Blank: Story = { name: 'S17 · New canvas', args: { screen: 's17-phone-new-canvas' } };
export const Elements: Story = { name: 'S18 · Elements', args: { screen: 's18-phone-elements' } };
export const Paper: Story = { name: 'S19 · Paper', args: { screen: 's19-phone-paper' } };
export const SizePanel: Story = { name: 'S20 · Size and opacity', args: { screen: 's20-phone-size-and-opacity' } };
export const Minimal: Story = { name: 'S21 · Minimal layout', args: { screen: 's21-phone-minimal-layout' } };
export const SaveFailed: Story = { name: 'S22 · A change could not be saved', args: { screen: 's22-phone-a-change-could-not-be-saved' } };
export const Preferences: Story = { name: 'S23 · Preferences', args: { screen: 's23-phone-preferences' } };
export const Canvas: Story = { name: 'S24 · Preferences, canvas', args: { screen: 's24-phone-preferences-canvas' } };
export const Pen: Story = { name: 'S25 · Preferences, pen and touch', args: { screen: 's25-phone-preferences-pen-and-touch' } };
