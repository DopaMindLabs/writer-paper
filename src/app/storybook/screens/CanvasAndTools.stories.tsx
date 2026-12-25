import type { Meta, StoryObj } from '@storybook/react-vite';
import { asDrawn, Screen } from './screen.fixture';

const meta = {
  title: 'Screens/Canvas and tools',
  component: Screen,
  parameters: asDrawn('The drawing screen on a computer. One panel opens at a time, with at most two bars at the bottom.'),
} satisfies Meta<typeof Screen>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Drawing: Story = { name: 'A · Drawing', args: { screen: 'a-drawing' } };
export const SizePanel: Story = { name: 'A2 · Size and opacity', args: { screen: 'a2-size-and-opacity' } };
export const SaveFailed: Story = { name: 'A3 · A change could not be saved', args: { screen: 'a3-a-change-could-not-be-saved' } };
export const Selection: Story = { name: 'I · Select and transform', args: { screen: 'i-select-and-transform' } };
export const Perspective: Story = { name: 'K · Perspective and rulers', args: { screen: 'k-perspective-and-rulers' } };
export const Symmetry: Story = { name: 'J · Symmetry', args: { screen: 'j-symmetry' } };
export const FullScreen: Story = { name: 'P · Full screen, dark', args: { screen: 'p-full-screen-dark' } };
export const InWriter: Story = { name: 'Q · Inside Writer', args: { screen: 'q-inside-writer' } };
export const ToolOptions: Story = { name: 'M · Options for each tool', args: { screen: 'm-options-for-each-tool' } };
