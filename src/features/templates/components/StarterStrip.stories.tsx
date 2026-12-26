import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { about, Held, onSurface } from '@/app/storybook/story.fixture';
import { StarterStrip } from './StarterStrip';

const meta = {
  title: 'Drawing app/Bars/Starters',
  component: StarterStrip,
  decorators: [onSurface],
  parameters: { ...about('Something small to react to, so nobody faces an empty page. It leaves with the first stroke. Blank is always first.') },
  args: { value: 'Squiggle', onChange: fn(), onShuffle: fn(), onPicture: fn(), templates: ['Graph axes','Timeline'], onTemplate: fn() },
  render: (args) => (
    <Held start={args.value}>{(value, set) => <StarterStrip {...args} value={value} onChange={set} />}</Held>
  ),
} satisfies Meta<typeof StarterStrip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Blot' }));
    await expect(canvas.getByRole('button', { name: 'Blot' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(canvas.getByRole('button', { name: 'Another one' }));
    await expect(args.onShuffle).toHaveBeenCalled();
    await userEvent.click(canvas.getByRole('button',{name:'Picture'}));
    await expect(args.onPicture).toHaveBeenCalled();
    await userEvent.selectOptions(canvas.getByLabelText('Template'),'Timeline');
    await expect(args.onTemplate).toHaveBeenCalledWith(1);
  },
};
