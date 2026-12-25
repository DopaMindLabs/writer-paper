import type { Meta, StoryObj } from '@storybook/react-vite';
import { asDrawn, Screen } from './screen.fixture';

const meta = {
  title: 'Screens/Later version',
  component: Screen,
  parameters: asDrawn('The 3D stack is not in the first version. It is kept here so the idea isn’t lost.'),
} satisfies Meta<typeof Screen>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Stack: Story = { name: 'Z1 · Stack, draw one slice', args: { screen: 'z1-stack-draw-one-slice-later' } };
export const StackTilt: Story = { name: 'Z2 · Stack, tilted', args: { screen: 'z2-stack-tilted-later' } };
export const StackCut: Story = { name: 'Z3 · Stack, cut open at one slice', args: { screen: 'z3-stack-cut-open-at-one-slice-later' } };
export const StackExport: Story = { name: 'Z4 · Export a stack', args: { screen: 'z4-export-a-stack-later' } };
export const TabletStack: Story = { name: 'R15 · Tablet, stack', args: { screen: 'r15-tablet-stack-later' } };
