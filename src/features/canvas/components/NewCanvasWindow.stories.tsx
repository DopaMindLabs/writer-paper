import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, fn } from 'storybook/test';
import { about, onSurface } from '@/app/storybook/story.fixture';
import { NewCanvasWindow } from './NewCanvasWindow';

const meta = {
  title: 'Drawing app/Windows/New canvas',
  component: NewCanvasWindow,
  decorators: [onSurface],
  parameters: { ...about('Starts on A4 with blank paper. Changing a size by hand clears the chosen preset.'), surface: { className: 'float' } },
  args: { onCreate: fn(), onClose: fn() },
} satisfies Meta<typeof NewCanvasWindow>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Choosing: Story = {
  play: async ({ canvas, userEvent, args }) => {
    const click = (name: string | RegExp) => userEvent.click(canvas.getByRole('button', { name }));
    await click('Landscape');
    await click('Landscape');
    await expect(canvas.getByRole('spinbutton', { name: 'Width' })).toHaveValue(297);
    await click('Portrait');
    await click('Portrait');
    await click('Flipbook');
    await click('Ruled');
    await click('Clear');
    await click('Create');
    await expect(args.onCreate).toHaveBeenCalledWith(expect.objectContaining({ width: 2480, height: 3508, background: 'transparent' }), 'Flipbook');
    await click(/^Square/);
    await expect(canvas.getByText('2048 × 2048 px')).toBeVisible();
  },
};
export const TooLarge: Story = {
  play: async ({ canvas }) => {
    const set = (name: string | RegExp, value: string) => fireEvent.change(canvas.getByRole('spinbutton', { name }), { target: { value } });
    await set('Height', '500');
    await set('Width', '9000');
    await set(/^Resolution/, '1200');
    await expect(canvas.getByRole('button', { name: 'Create' })).toBeDisabled();
    await fireEvent.change(canvas.getByRole('combobox', { name: 'Unit' }), { target: { value: 'px' } });
    await expect(canvas.getByRole('button', { name: 'Create' })).toBeEnabled();
    await fireEvent.change(canvas.getByRole('combobox', { name: 'Unit' }), { target: { value: 'mm' } });
  },
};
export const Dark: Story = { parameters: { surface: { theme: 'dark', className: 'float' } } };
export const TabletPage: Story = {
  args: { page: true },
  parameters: { layout: 'fullscreen', surface: { touch: true, pad: false, className: 'h-dvh' } },
};
export const PhonePage: Story = {
  args: { page: true },
  parameters: { layout: 'fullscreen', surface: { phone: true, pad: false, className: 'h-dvh w-[390px] max-w-full' } },
};
