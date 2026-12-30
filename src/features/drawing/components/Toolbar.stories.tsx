import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { phoneTools } from '@/editor/tools';
import { about, dark, Held, onSurface, touch } from '@/app/storybook/story.fixture';
import { Toolbar } from './Toolbar';

const meta = {
  title: 'Drawing app/Bars/Toolbar',
  component: Toolbar,
  decorators: [onSurface],
  parameters: { ...about('Sits at the bottom on desktop. On tablets it stands in one column on the left, or on the right for left-handed drawing. Long tool lists can be changed in Preferences.') },
  args: { size:{width:12,open:false,onClick:fn()}, tool: 'brush', colour: '#a85c44', canUndo: true, onTool: fn(), onColour: fn(), onUndo: fn(), onRedo: fn() },
  render: (args) => (
    <Held start={args.tool}>{(tool, set) => <Toolbar {...args} tool={tool} onTool={set} />}</Held>
  ),
} satisfies Meta<typeof Toolbar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {
  play: async ({ canvas, userEvent, args }) => {
    const size = canvas.getByRole('button', { name: 'Size and opacity', expanded: false });
    await expect(size).toHaveAttribute('title', 'Size and opacity');
    await expect(size.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    await userEvent.click(canvas.getByRole('button', { name: 'Eraser' }));
    await expect(canvas.getByRole('button', { name: 'Eraser' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(canvas.getByRole('button', { name: 'Undo' }));
    await expect(args.onUndo).toHaveBeenCalled();
    await expect(canvas.getByRole('button', { name: 'Redo' })).toBeDisabled();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('button', { name: 'Brush' })).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(canvas.getByRole('button', { name: 'Undo' })).toHaveFocus();
    await userEvent.keyboard('{Home} ');
    await expect(canvas.getByRole('button', { name: 'Brush' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.keyboard('{End}');
    await expect(canvas.getByRole('button', { name: 'Undo' })).toHaveFocus();
  },
};
export const Tablet: Story = { args: { upright: true }, parameters: touch,
  play: async ({canvas})=>{
    await expect(canvas.getByRole('group',{name:'Drawing tools'})).toHaveTextContent(/^$/);
    await expect(canvas.getByRole('button',{name:'Brush'})).toHaveAttribute('title','Brush');
  } };
export const Phone: Story = { args: { tools: phoneTools, onMore:fn(), className:'h-[72px] w-[390px] justify-evenly' }, parameters: touch };
export const ColourOpen: Story = { args: { colourOpen: true,activePanel:true } };
export const Dark: Story = { parameters: dark };
export const Focus: Story = {args:{tools:['brush','eraser'],hideColour:true,hideHistory:true,size:undefined}};
export const SizeOpen: Story = {
  args: { size: { width: 12, open: true, onClick: fn() }, activePanel: true },
  play: async ({ canvas, userEvent, args }) => {
    const size = canvas.getByRole('button', { name: 'Size and opacity', expanded: true });
    await userEvent.click(size);
    await expect(args.size?.onClick).toHaveBeenCalledOnce();
  },
};
export const Painting:Story={
  args:{upright:true,tools:['brush','eraser','fill','select'],hideColour:true,
    painting:{picking:false,smudging:true,onPick:fn(),onSmudge:fn()}},
};
export const Minimal: Story = {args:{tools:phoneTools,size:undefined,minimal:true}};
