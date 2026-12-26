import type { Meta, StoryObj } from '@storybook/react-vite';
import { asDrawn, Screen } from './screen.fixture';

const meta = {
  title: 'Screens/Buttons and layouts',
  component: Screen,
  parameters: asDrawn('Every button, menu and bar can move. Settings always stays reachable.'),
} satisfies Meta<typeof Screen>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Settings: Story = { name: 'O · Settings, pen and touch', args: { screen: 'o-settings-pen-and-touch' } };
export const ToolLayout: Story = { name: 'O2 · Settings, buttons', args: { screen: 'o2-settings-buttons' } };
export const MenuLayout: Story = { name: 'O3 · Settings, quick menu', args: { screen: 'o3-settings-quick-menu' } };
export const LayerMenuLayout: Story = { name: 'O4 · Settings, layer menu', args: { screen: 'o4-settings-layer-menu' } };
export const Arrange: Story = { name: 'O5 · Arrange buttons', args: { screen: 'o5-arrange-buttons' } };
export const MoreMenu: Story = { name: 'O6 · More menu', args: { screen: 'o6-more-menu' } };
export const Layouts: Story = { name: 'O7 · Settings, layouts', args: { screen: 'o7-settings-layouts' } };
export const PaintingLayout: Story = { name: 'O8 · Painting layout in use', args: { screen: 'o8-painting-layout-in-use' } };
export const MinimalLayout: Story = { name: 'O10 · Minimal layout in use', args: { screen: 'o10-minimal-layout-in-use' } };
export const LeftHand: Story = { name: 'O9 · Left hand, sides swapped', args: { screen: 'o9-left-hand-sides-swapped' } };
