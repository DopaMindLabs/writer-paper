import type { Meta, StoryObj } from '@storybook/react-vite';
import { about, dark, onSurface, touch } from '@/app/storybook/story.fixture';
import { WindowNotice } from './WindowNotice';

const meta = {
  title: 'Drawing app/Controls/Window notice',
  component: WindowNotice,
  decorators: [onSurface],
  parameters: about('A failure in a window is one line in its foot. The black button beside it says Try again.'),
  args: { message: 'Not enough space to export' },
} satisfies Meta<typeof WindowNotice>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Touch: Story = { parameters: touch };
export const Dark: Story = { parameters: dark };
