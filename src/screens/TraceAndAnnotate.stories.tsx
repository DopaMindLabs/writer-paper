import type { Meta, StoryObj } from '@storybook/react-vite';
import { asDrawn, Screen } from './screen.fixture';

const meta = {
  title: 'Screens/Trace and annotate',
  component: Screen,
  parameters: asDrawn('Working over a picture. The microscope slide is invented, not real data.'),
} satisfies Meta<typeof Screen>;
export default meta;
type Story = StoryObj<typeof meta>;

export const AddPicture: Story = { name: 'T1 · Add a picture', args: { screen: 't1-add-a-picture' } };
export const Trace: Story = { name: 'T2 · Trace over a picture', args: { screen: 't2-trace-over-a-picture' } };
export const Annotate: Story = { name: 'T3 · Annotate a picture', args: { screen: 't3-annotate-a-picture' } };
export const AnnotateHand: Story = { name: 'T4 · Annotate by hand', args: { screen: 't4-annotate-by-hand' } };
