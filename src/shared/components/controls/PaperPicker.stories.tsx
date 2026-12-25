import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { about, Held, onSurface } from '@/app/storybook/story.fixture';
import { PaperPicker } from './PaperPicker';

const meta = {
  title: 'Drawing app/Controls/Paper picker',
  component: PaperPicker,
  decorators: [onSurface],
  parameters: { ...about('Blank, dots, grid and ruled. Paper is a setting, so it can change at any time without touching the drawing.') },
  args: { value: 'blank', onChange: fn(), className: 'w-64' },
  render: (args) => (
    <Held start={args.value}>{(value, set) => <PaperPicker {...args} value={value} onChange={set} />}</Held>
  ),
} satisfies Meta<typeof PaperPicker>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Grid' }));
    await expect(canvas.getByRole('button', { name: 'Grid' })).toHaveAttribute('aria-pressed', 'true');
  },
};
