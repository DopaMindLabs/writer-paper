import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, fn } from 'storybook/test';
import { brush, type BrushPreset } from '@dopamindlabs/writer-paper/drawing';
import { about, Held, onSurface } from '@/app/storybook/story.fixture';
import { BrushesPanel, type StrokeSettings } from './BrushesPanel';

const meta = {
  title: 'Drawing app/Panels/Brushes',
  component: BrushesPanel,
  decorators: [onSurface],
  parameters: { ...about('Previews are grey so shape and texture stand out. Tidy shapes is off until chosen, so freehand marks stay as drawn.'), surface: { className: 'float flex h-[458px] w-[720px]' } },
  args: {
    value: brush('watercolour'), onChange: fn(), onEdit: fn(), onStroke: fn(),
    stroke: { mode: 'steady', steadiness: 60, snapAngles: false },
  },
  render: (args) => (
    <Held<{ value: BrushPreset; stroke: StrokeSettings }> start={args}>{({ value, stroke }, set) => (
      <BrushesPanel {...args} value={value} stroke={stroke}
        onChange={(next) => { set({ stroke, value: next }); }} onStroke={(next) => { set({ value, stroke: next }); }} />
    )}</Held>
  ),
} satisfies Meta<typeof BrushesPanel>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Pens' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Fountain pen' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Edit Fountain pen' }));
    await expect(args.onEdit).toHaveBeenCalled();
    await fireEvent.change(canvas.getByRole('slider', { name: 'Steadiness' }), { target: { value: '20' } });
    await userEvent.click(canvas.getByRole('button', { name: 'Snap angles' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Freehand' }));
    await expect(canvas.getByRole('slider', { name: 'Steadiness' })).toBeDisabled();
  },
};
export const Search: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Find a brush' }));
    const box = canvas.getByRole('searchbox');
    await userEvent.type(box, 'pencil');
    await expect(canvas.getByRole('button', { name: 'Soft pencil' })).toBeVisible();
    await userEvent.type(box, 'zzz');
    await expect(canvas.getByText(/No brush by that name/)).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Find a brush' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Find a brush' }));
    await userEvent.type(canvas.getByRole('searchbox'), 'pen');
  },
};
export const Tablet: Story = {
  parameters: { surface: { touch: true, className: 'float flex h-[546px] w-[760px]' } },
};
export const Phone: Story = {
  args: { narrow: true },
  parameters: { surface: { phone: true, className: 'float flex h-[560px] w-[390px]' } },
  play: async ({ canvas, userEvent, args }) => {
    const pencil = canvas.getByRole('button', { name: 'Soft pencil' });
    await userEvent.click(pencil);
    await expect(pencil).toHaveAttribute('aria-pressed', 'true');
    await expect(canvas.getByRole('button', { name: 'Watercolour' })).toHaveAttribute('aria-pressed', 'false');
    await expect(canvas.queryByRole('button', { name: 'Edit Watercolour' })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Edit Soft pencil' }));
    await expect(args.onEdit).toHaveBeenCalledOnce();
    await userEvent.click(canvas.getByRole('button', { name: 'Smudge' }));
    await expect(canvas.getByRole('button', { name: 'Edit Smudge' })).toBeVisible();
  },
};
export const Saved: Story = {
  args:{saved:[brush('graphite',{name:'Notebook',width:8})]},
  play:async ({canvas,userEvent}) => {
    await userEvent.click(canvas.getByRole('button',{name:'My brushes'}));
    await userEvent.click(canvas.getByRole('button',{name:'Notebook'}));
    await expect(canvas.getByRole('button',{name:'Edit Notebook'})).toBeVisible();
  },
};
