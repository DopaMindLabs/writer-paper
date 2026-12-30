import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, fn, within } from 'storybook/test';
import { palettes, type Palette } from '@dopamindlabs/writer-paper/drawing';
import { about, Held, onSurface } from '@/app/storybook/story.fixture';
import { ColourPanel } from './ColourPanel';

const meta = {
  title: 'Drawing app/Panels/Colour',
  component: ColourPanel,
  decorators: [onSurface],
  parameters: { ...about('Four ways to the same colour. The two blocks at the foot compare the new colour with the last one. Okabe–Ito is safe for most colour vision.'), surface: { className: 'float w-[328px]' } },
  args: {
    colour: '#a85c44', previous: '#566a8c', onChange: fn(), onPick: fn(), onPalettes: fn(),
    recent: ['#a85c44', '#566a8c', '#5f7347', '#855074', '#c98a3c', '#161616', '#6d6d6d', '#e8e2d6'],
    palettes: palettes.map((palette, index) => ({ ...palette, favourite: index < 2 })), className: 'h-[480px]',
  },
  render: (args) => (
    <Held<{ colour: string; list: readonly Palette[] }> start={{ colour: args.colour, list: args.palettes }}>{({ colour, list }, set) => (
      <ColourPanel {...args} colour={colour} palettes={list}
        onChange={(next) => { set({ list, colour: next }); }} onPalettes={(next) => { set({ colour, list: next }); }} />
    )}</Held>
  ),
} satisfies Meta<typeof ColourPanel>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Wheel: Story = {
  play: async ({ canvas, userEvent }) => {
    const hue = canvas.getByRole('slider', { name: 'Hue' });
    const before = hue.getAttribute('aria-valuenow');
    hue.focus();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}x');
    await expect(hue.getAttribute('aria-valuenow')).not.toBe(before);
    canvas.getByRole('slider', { name: 'Shade' }).focus();
    await userEvent.keyboard('{ArrowUp}{ArrowLeft}{ArrowDown}');
    for (const slider of canvas.getAllByRole('slider')) {
      const box = slider.getBoundingClientRect();
      const at = { pointerId: 1, clientX: box.left + box.width * 0.8, clientY: box.top + box.height * 0.4 };
      await fireEvent.pointerMove(slider, at);
      await fireEvent.pointerMove(slider, { ...at, buttons: 1 });
    }
    await userEvent.click(canvas.getByRole('button', { name: '#5f7347' }));
    await expect(canvas.getByRole('textbox', { name: 'Hex' })).toHaveValue('#5F7347');
  },
};
export const FromGrey: Story = {
  args: {colour:'#808080'},
  play: async ({canvas,userEvent}) => {
    const hue = canvas.getByRole('slider',{name:'Hue'});
    hue.focus();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    await expect(hue).toHaveAttribute('aria-valuenow','10');
    canvas.getByRole('slider',{name:'Shade'}).focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('textbox',{name:'Hex'})).not.toHaveValue('#808080');
  },
};
export const Sliders: Story = {
  args: { view: 'Sliders' },
  play: async ({ canvas, userEvent }) => {
    const move = (name: string, value: number) => fireEvent.change(canvas.getByRole('slider', { name }), { target: { value } });
    await move('Green', 200);
    await expect(canvas.getByRole('textbox', { name: 'Hex' })).toHaveValue('#A8C844');
    await move('Hue', 200);
    await move('Saturation', 60);
    await move('Lightness', 40);
    await userEvent.click(canvas.getByRole('button', { name: 'HSV' }));
    await expect(canvas.getByRole('slider', { name: 'Brightness' })).toBeVisible();
  },
};
export const Harmony: Story = {
  args: { view: 'Harmony' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Opposite' }));
    const swatches = within(canvas.getByRole('group', { name: 'Related colours' })).getAllByRole('button');
    await expect(swatches).toHaveLength(2);
    swatches[1].focus();
    await userEvent.tab({ shift: true });
    await expect(swatches[0]).toHaveFocus();
  },
};
export const Palettes: Story = {
  args: { view: 'Palettes' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'New palette' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Add Dusk to favourites' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Favourites' }));
    await expect(canvas.getByRole('heading', { name: 'Dusk' })).toBeVisible();
  },
};
export const NoFavourites: Story = {
  args: { view: 'Palettes', palettes: [] },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Favourites' }));
    await expect(canvas.getByText(/No favourites yet/)).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'New palette' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Add Palette 1 to favourites' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Favourites' }));
    await expect(canvas.getByText('Palette 1')).toBeVisible();
  },
};
export const TypeAColour: Story = {
  play: async ({ canvas, userEvent }) => {
    const hex = () => canvas.getByRole('textbox', { name: 'Hex' });
    await userEvent.clear(hex());
    await userEvent.type(hex(), '#12');
    await expect(hex()).toHaveAttribute('aria-invalid', 'true');
    await userEvent.type(hex(), '3456{Enter}');
    await expect(canvas.getByRole('img', { name: /New colour #123456/ })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Random colour' }));
  },
};
export const Dark: Story = { parameters: { surface: { theme: 'dark', className: 'float w-[328px]' } } };
