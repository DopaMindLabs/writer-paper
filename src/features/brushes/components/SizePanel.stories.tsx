import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, fn } from 'storybook/test';
import { brush } from '@dopamindlabs/writer-paper/drawing';
import { about, Held, onSurface } from '@/app/storybook/story.fixture';
import { SizePanel } from './SizePanel';

const meta = {
  title: 'Drawing app/Panels/Size and opacity',
  component: SizePanel,
  decorators: [onSurface],
  parameters: { ...about('A stroke painted by the drawing engine follows both sliders. Tap Pen again in Minimal to choose a pen here.'),
    surface:{className:'float w-72'} },
  args: { preset:brush('pen',{colour:'#a85c44',width:12,opacity:0.8}), onChange:fn() },
  render: args => <Held start={args.preset}>{(preset,set) => <SizePanel {...args} preset={preset} onChange={set}/>}</Held>,
} satisfies Meta<typeof SizePanel>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {
  play: async ({canvas}) => {
    const size=canvas.getByRole('slider',{name:'Size'});
    await fireEvent.change(size,{target:{value:'7.5'}});
    await expect(size).toHaveAttribute('aria-valuetext','7.5 px');
    const opacity=canvas.getByRole('slider',{name:'Opacity'});
    await fireEvent.change(opacity,{target:{value:'25'}});
    await expect(opacity).toHaveAttribute('aria-valuetext','25%');
  },
};
export const Tablet: Story = {parameters:{surface:{touch:true,className:'float w-[328px]'}}};
export const Phone: Story = {parameters:{surface:{phone: true,className:'w-[390px] max-w-full border-y border-rule'}}};
export const MinimalPen: Story = {
  ...Tablet, args:{minimal:true,preset:brush('pen')},
  play:async ({canvas,userEvent}) => {
    await userEvent.click(canvas.getByRole('button',{name:'Pencil'}));
    await expect(canvas.getByRole('slider',{name:'Size'})).toHaveValue('2');
  },
};
export const Eraser: Story = {
  args: { preset: brush('hardEraser') },
  play: async ({ canvas }) => {
    const size = canvas.getByRole('slider', { name: 'Size' });
    const opacity = canvas.getByRole('slider', { name: 'Opacity' });
    await fireEvent.change(size, { target: { value: '18' } });
    await fireEvent.change(opacity, { target: { value: '45' } });
    await expect(size).toHaveAttribute('aria-valuetext', '18 px');
    await expect(opacity).toHaveAttribute('aria-valuetext', '45%');
  },
};
export const Dark: Story = {parameters:{surface:{theme:'dark',className:'float w-72'}}};
