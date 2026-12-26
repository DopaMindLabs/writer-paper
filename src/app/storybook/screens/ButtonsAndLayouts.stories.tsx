import type { Meta, StoryObj } from '@storybook/react-vite';
import { asDrawn, Screen } from './screen.fixture';

const meta = {
  title: 'Screens/Buttons and layouts',
  component: Screen,
  parameters: asDrawn('Every button, menu and bar can move. Preferences always stays reachable.'),
} satisfies Meta<typeof Screen>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Preferences: Story = { name: 'O · Preferences', args: { screen: 'o-preferences' } };
export const ToolLayout: Story = { name: 'O2 · Preferences, buttons', args: { screen: 'o2-preferences-buttons' } };
export const MenuLayout: Story = { name: 'O3 · Preferences, quick menu', args: { screen: 'o3-preferences-quick-menu' } };
export const LayerMenuLayout: Story = { name: 'O4 · Preferences, layer menu', args: { screen: 'o4-preferences-layer-menu' } };
export const Arrange: Story = { name: 'O5 · Arrange buttons', args: { screen: 'o5-arrange-buttons' } };
export const MoreMenu: Story = { name: 'O6 · More menu', args: { screen: 'o6-more-menu' } };
export const Layouts: Story = { name: 'O7 · Layouts', args: { screen: 'o7-layouts' } };
export const PaintingLayout: Story = { name: 'O8 · Painting layout in use', args: { screen: 'o8-painting-layout-in-use' } };
export const MinimalLayout: Story = { name: 'O10 · Minimal layout in use', args: { screen: 'o10-minimal-layout-in-use' } };
export const LeftHand: Story = { name: 'O9 · Left hand, sides swapped', args: { screen: 'o9-left-hand-sides-swapped' } };
