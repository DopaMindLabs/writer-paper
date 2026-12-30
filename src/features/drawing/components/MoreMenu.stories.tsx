import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { about, onSurface } from '@/app/storybook/story.fixture';
import { actions } from '@/editor/topActions';
import { allTools } from '@/editor/tools';
import { Redo2 } from '@dopamindlabs/writer-ui/icons';
import { MoreMenu } from './MoreMenu';

const meta = {
  title: 'Drawing app/Panels/More menu',
  component: MoreMenu,
  decorators: [onSurface],
  parameters: { ...about('Type to find a tool. Hide Export where the top bar already has it.'), surface: { className: 'w-72 border-l border-rule' } },
  args: { onSelect: fn(), hide: [] },
} satisfies Meta<typeof MoreMenu>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('menuitem', { name: 'Settings' }));
    await expect(args.onSelect).toHaveBeenCalledWith('Settings');
  },
};
export const Tablet: Story = {
  parameters: { surface: { touch:true, className:'w-[328px] border-l border-rule' } },
};
export const Phone: Story = {
  args: { shortcuts: [actions.adjust,actions.fullScreen,actions.export] },
  parameters: { layout: 'fullscreen', surface: { phone: true, className: 'w-[390px] max-w-full' } },
};
export const Searching: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('searchbox'), 'flip v');
    await expect(canvas.getAllByRole('menuitem')).toHaveLength(1);
  },
};
export const NothingFound: Story = {
  args: { hide: undefined },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('searchbox'), 'spoon');
    await expect(canvas.getByRole('status')).toHaveTextContent('Nothing called “spoon”.');
  },
};
export const Dark: Story = { parameters: { surface: { theme: 'dark', className: 'w-72 border-l border-rule' } } };
export const Minimal: Story = {
  args:{shortcuts:[allTools.select,allTools.shapes,allTools.fill,allTools.text,{label:'Redo',icon:Redo2},
    actions.guides,actions.adjust,actions.layers,actions.fullScreen,actions.export]},
  parameters:{surface:{touch:true,className:'w-[328px] border-l border-rule'}},
  play:async ({canvas,userEvent,args})=>{
    await userEvent.click(canvas.getByRole('button',{name:'Layers'}));
    await expect(args.onSelect).toHaveBeenCalledWith('Layers');
  },
};
