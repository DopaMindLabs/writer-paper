import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, fn } from 'storybook/test';
import { about, Held, onSurface } from '@/app/storybook/story.fixture';
import { AdjustPanel } from './AdjustPanel';

const meta = {
  title: 'Drawing app/Panels/Adjust',
  component: AdjustPanel,
  decorators: [onSurface],
  parameters: { ...about('Sliders start in the middle. Closing without applying leaves the layer as it was.'), surface: { className: 'w-72 border-l border-rule' } },
  args: { value: {}, onChange: fn(), onApply: fn(), onCancel: fn(), className: 'h-[720px]' },
  render: (args) => (
    <Held start={args.value}>{(value, set) => <AdjustPanel {...args} value={value} onChange={set} />}</Held>
  ),
} satisfies Meta<typeof AdjustPanel>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Changing: Story = {
  play: async ({ canvas, userEvent }) => {
    const hue = canvas.getByRole('slider', { name: 'Hue' });
    await fireEvent.change(hue, { target: { value: '18' } });
    await expect(hue).toHaveAttribute('aria-valuetext', '+18');
    await fireEvent.change(canvas.getByRole('slider', { name: 'Yellow to blue' }), { target: { value: '-14' } });
    await userEvent.click(canvas.getByRole('button', { name: 'Shadows' }));
    await fireEvent.change(canvas.getByRole('slider', { name: 'Sharpen' }), {target:{value:'35'}});
    await expect(canvas.getByRole('button',{name:'Sharpen'})).toHaveAttribute('aria-pressed','true');
    await userEvent.click(canvas.getByRole('button', { name: 'Greyscale' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Blur' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Blur' }));
    await expect(canvas.getByRole('button', { name: 'Greyscale' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
    await expect(canvas.getByRole('button', { name: 'Greyscale' })).toHaveAttribute('aria-pressed', 'false');
  },
};
export const Dark: Story = { parameters: { surface: { theme: 'dark', className: 'w-72 border-l border-rule' } } };
