import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Slider } from '@/shared/components/controls/Slider';
import { Choice } from '@/shared/components/controls/Choice';
import { about, dark, onSurface, touch } from '@/app/storybook/story.fixture';
import { OptionBar } from './OptionBar';

const meta = {
  title: 'Drawing app/Bars/Tool options',
  component: OptionBar,
  decorators: [onSurface],
  parameters: { ...about('One extra bar above the tools, only for the tool in use. Never show more than two bars at the bottom.') },
  args: { set: 'select', label: 'Select options', pressed: ['Draw around'], onOption: fn() },
} satisfies Meta<typeof OptionBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Eraser: Story = {
  args: {
    set: 'eraser', label: 'Eraser options', pressed: ['Hard edge'],
    children: <Slider hideLabel label="Hardness" value={90} onChange={fn()} className="w-24 px-2" />,
  },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Soft edge' }));
    await expect(args.onOption).toHaveBeenCalledWith('Soft edge');
  },
};
export const Select: Story = {};
export const Transform: Story = { args: { set: 'transform', label: 'Selection', pressed: [] } };
export const Shapes: Story = { args: { set: 'shapes', label: 'Shape options', pressed: ['Rectangle', 'Draw with current brush'] } };
export const Fill: Story = { args: { set: 'fill', label: 'Fill options', pressed: ['Straight gradient'] } };
export const Text: Story = {
  args: {
    set: 'text', label: 'Text options', pressed: ['Bold'],
    children: <Choice plain label="Typeface" options={['Caveat', 'Geist']} value="Caveat" onChange={fn()} className="w-24 px-2" />,
  },
};
export const Annotate: Story = { args: { set: 'annotate', label: 'Annotate options', pressed: ['Label', 'Show annotations'] } };
export const Touch: Story = { parameters: touch };
export const Dark: Story = { parameters: dark };
