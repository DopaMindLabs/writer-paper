import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, fn } from 'storybook/test';
import { brush } from '@dopamindlabs/writer-paper/drawing';
import { about, Held, onSurface } from '@/app/storybook/story.fixture';
import { BrushEditor } from './BrushEditor';

const meta = {
  title: 'Drawing app/Windows/Brush editor',
  component: BrushEditor,
  decorators: [onSurface],
  parameters: { ...about('The three strokes on the right change as you move a slider. Reset goes back to the brush as it came.'), surface: { className: 'float' } },
  args: { preset: brush('watercolour'), onChange: fn(), onDuplicate: fn(), onClose: fn() },
  render: (args) => (
    <Held start={args.preset}>{(preset, set) => <BrushEditor {...args} preset={preset} onChange={set} />}</Held>
  ),
} satisfies Meta<typeof BrushEditor>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Shape: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await fireEvent.change(canvas.getByRole('slider', { name: 'Size' }), { target: { value: '12' } });
    await fireEvent.change(canvas.getByRole('slider', { name: 'Hardness' }), { target: { value: '80' } });
    const opacity = canvas.getByRole('slider', { name: 'Opacity' });
    await fireEvent.change(opacity, { target: { value: '65' } });
    await expect(opacity).toHaveAttribute('aria-valuetext', '65%');
    await fireEvent.change(canvas.getByRole('slider', { name: 'Rotation' }), { target: { value: '30' } });
    await userEvent.click(canvas.getByRole('switch', { name: 'Turn with the stroke' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Flat' }));
    await expect(canvas.getByRole('slider', { name: 'Size' })).toHaveAttribute('aria-valuetext', '12 px');
    await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
    await expect(canvas.getByRole('slider', { name: 'Size' })).toHaveAttribute('aria-valuetext', '28 px');
    await userEvent.click(canvas.getByRole('button', { name: 'Duplicate' }));
    await expect(args.onDuplicate).toHaveBeenCalled();
  },
};
export const Texture: Story = {
  args: { section: 'Texture' },
  play: async ({ canvas, userEvent }) => {
    await fireEvent.change(canvas.getByRole('slider', { name: 'Scale' }), { target: { value: '200' } });
    await fireEvent.change(canvas.getByRole('slider', { name: 'Depth' }), { target: { value: '60' } });
    await userEvent.click(canvas.getByRole('switch', { name: 'Invert texture' }));
    await userEvent.click(canvas.getByRole('button', { name: 'None' }));
    await expect(canvas.getByRole('slider', { name: 'Depth' })).toBeDisabled();
  },
};
export const Pen: Story = {
  args: { section: 'Pen' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('switch', { name: 'Opacity' }));
    await userEvent.click(canvas.getByRole('switch', { name: 'Size' }));
    await userEvent.click(canvas.getByRole('switch', { name: 'Tilt widens the stroke' }));
    await userEvent.click(canvas.getByRole('switch', { name: 'Barrel turn rotates the brush' }));
    await expect(canvas.getByRole('switch', { name: 'Opacity' })).toBeChecked();
    await expect(canvas.getByRole('switch', { name: 'Size' })).not.toBeChecked();
  },
};
export const Variation: Story = {
  args: { section: 'Variation' },
  play: async ({ canvas }) => {
    const angle = canvas.getByRole('slider', { name: 'Angle' });
    await fireEvent.change(angle, { target: { value: '35' } });
    await expect(angle).toHaveAttribute('aria-valuetext', '35%');
  },
};
export const TabletPage: Story = {
  args: { page: true },
  parameters: { layout: 'fullscreen', surface: { touch: true, pad: false, className: 'h-dvh' } },
};
export const PhonePage: Story = {
  args: { page: true },
  parameters: { layout: 'fullscreen', surface: { phone: true, pad: false, className: 'h-dvh w-[390px] max-w-full' } },
};
