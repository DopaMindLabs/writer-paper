import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { about, onSurface, touch } from '@/app/storybook/story.fixture';
import { Welcome } from './Welcome';

const meta = {
  title: 'Drawing app/Bars/Welcome',
  component: Welcome,
  decorators: [onSurface],
  parameters: about('Sits below the drawing until the first stroke. The phone layout stacks the same actions.'),
  args: { onShuffle: fn(), onBlank: fn(), onTrace: fn(), onScan: fn(), onSample: fn() },
} satisfies Meta<typeof Welcome>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {
  play: async ({canvas, userEvent, args}) => {
    await userEvent.click(canvas.getByRole('button', {name:'Another drawing'}));
    await expect(args.onShuffle).toHaveBeenCalledOnce();
    await userEvent.click(canvas.getByRole('button', {name:'Blank canvas'}));
    await expect(args.onBlank).toHaveBeenCalled();
    await userEvent.click(canvas.getByRole('button', {name:'Trace a picture'}));
    await expect(args.onTrace).toHaveBeenCalled();
  },
};
export const Phone: Story = {
  parameters: touch,
  decorators: [Story => <div className="w-[390px] max-w-full"><Story/></div>],
  args: {phone:true},
  play: async ({canvas, userEvent, args}) => {
    await userEvent.click(canvas.getByRole('button', {name:'Scan a sketch'}));
    await expect(args.onScan).toHaveBeenCalled();
    await userEvent.click(canvas.getByRole('button', {name:'See a sample'}));
    await expect(args.onSample).toHaveBeenCalled();
  },
};
