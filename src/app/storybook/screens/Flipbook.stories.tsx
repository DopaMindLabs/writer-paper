import type { Meta, StoryObj } from '@storybook/react-vite';
import { asDrawn, Screen } from './screen.fixture';

const meta = {
  title: 'Screens/Flipbook',
  component: Screen,
  parameters: asDrawn('Pages in time.'),
} satisfies Meta<typeof Screen>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Flipbook: Story = { name: 'L · Flipbook', args: { screen: 'l-flipbook' } };
