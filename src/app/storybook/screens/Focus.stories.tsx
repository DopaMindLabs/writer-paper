import type { Meta, StoryObj } from '@storybook/react-vite';
import { asDrawn, Screen } from './screen.fixture';

const meta = {
  title: 'Screens/Focus',
  component: Screen,
  parameters: asDrawn('One goal, few tools, everything else out of sight.'),
} satisfies Meta<typeof Screen>;
export default meta;
type Story = StoryObj<typeof meta>;

export const FocusStart: Story = { name: 'V1 · Start focus', args: { screen: 'v1-start-focus' } };
export const FocusOn: Story = { name: 'V2 · Focus on', args: { screen: 'v2-focus-on' } };
export const FocusEnd: Story = { name: 'V3 · Focus, time is up', args: { screen: 'v3-focus-time-is-up' } };
