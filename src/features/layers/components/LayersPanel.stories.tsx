import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, fn, within } from 'storybook/test';
import type { DrawingDocument } from '@dopamindlabs/writer-paper/drawing';
import { bird, cell } from '@/app/storybook/samples.fixture';
import { about, editing, Held, onSurface } from '@/app/storybook/story.fixture';
import { ElementsPanel } from './ElementsPanel';
import { LayersPanel } from './LayersPanel';

const meta = {
  title: 'Drawing app/Panels/Layers',
  component: LayersPanel,
  decorators: [onSurface],
  parameters: { ...about('Front layers are on top. Folders indent, a bent arrow shows a clipped layer and a padlock shows a locked one. The dots open the options for the chosen layer.'), surface: { className: 'w-72 border-l border-rule' } },
  args: { drawing: cell(), selected: 1, onSelect: fn(), onEdit: fn(), onClose: fn(), onPicture:fn(), panel:'Layers', className: 'h-[620px]' },
  render: (args) => (
    <Held<{ drawing: DrawingDocument; selected: number; panel?:'Layers'|'Elements' }> start={args}>{(state, set) => {
      // An edit and the selection after it arrive together, so both build on the newest copy.
      let latest = state;
      const update = (fields: Partial<typeof state>) => { latest = { ...latest, ...fields }; set(latest); };
      return (
        <LayersPanel {...args} {...state} onPanel={panel=>update({panel})}
          elements={<ElementsPanel elements={[cell(),bird()]} onPlace={fn()} onSave={fn()}/>}
          onSelect={(selected) => { update({ selected }); }}
          onEdit={(change) => { editing(state.drawing, (drawing) => { update({ drawing }); })(change); }} />
      );
    }}</Held>
  ),
} satisfies Meta<typeof LayersPanel>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Elements:Story={
  play:async ({canvas,userEvent})=>{
    await userEvent.click(canvas.getByRole('button',{name:'Elements'}));
    await expect(canvas.getByRole('button',{name:'Save layer as element'})).toBeEnabled();
  },
};
export const SecondFrame: Story = {
  args: {drawing:bird(),frame:1,selected:0},
  play: async ({canvas,userEvent}) => {
    await userEvent.click(canvas.getByRole('button',{name:'New layer'}));
    await expect(canvas.getByRole('button',{name:'Layer 2',pressed:true})).toBeVisible();
    await userEvent.click(canvas.getByRole('button',{name:'Hide Bird'}));
    await expect(canvas.getByRole('button',{name:'Show Bird'})).toBeVisible();
    await userEvent.click(canvas.getByRole('button',{name:'Layer 2 options'}));
    await userEvent.click(canvas.getByRole('menuitem',{name:/^Duplicate/}));
    await expect(canvas.getByRole('button',{name:'Layer 2 copy',pressed:true})).toBeVisible();
  },
};
export const Options: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Wash options' }));
    await expect(canvas.getByRole('menu', { name: 'Wash options' })).toBeVisible();
  },
};
export const Editing: Story = {
  play: async ({ canvas, userEvent }) => {
    const pick = async (name: string) => {
      const layers = canvas.getByRole('list', { name: 'Layers, front to back' });
      const selected = within(layers).getByRole('button', { pressed: true });
      const row = selected.closest('li');
      if (!row) throw new Error('Missing layer');
      await userEvent.click(within(row).getByRole('button', { name: / options$/ }));
      await userEvent.click(canvas.getByRole('menuitem', { name: new RegExp(`^${name}`) }));
    };
    for (const name of ['Duplicate', 'Move up', 'Move down', 'Flip across', 'Flip down', 'Clip to layer below',
      'Join marks to layer below', 'Clear', 'Delete']) await pick(name);
    await expect(canvas.queryByRole('button', { name: 'Wash', pressed: true })).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'New layer' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Lock transparency' }));
    const blend = canvas.getByRole('combobox', { name: 'Blend' });
    await userEvent.selectOptions(blend, 'Colour dodge');
    await expect(blend).toHaveValue('Colour dodge');
    await userEvent.selectOptions(blend, 'Screen');
    await expect(blend).toHaveValue('Screen');
    await fireEvent.change(canvas.getByRole('slider', { name: 'Opacity' }), { target: { value: '30' } });
    await userEvent.click(canvas.getByRole('button', { name: 'Hide Labels' }));
    await expect(canvas.getByRole('button', { name: 'Show Labels' })).toBeVisible();
  },
};
export const Refused: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Lock layer' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Wash options' }));
    await userEvent.click(canvas.getByRole('menuitem', { name: 'Delete' }));
    await expect(canvas.getByRole('alert')).toHaveTextContent('Delete is not possible for Wash.');
  },
};
export const Organisation:Story={
  args:{selection:[{x:0,y:0},{x:500,y:0},{x:250,y:500}]},
  play:async ({canvas,userEvent})=>{
    const button=(name:string)=>canvas.getByRole('button',{name});
    await userEvent.click(button('Hide group Cell'));
    await userEvent.click(button('Show group Cell'));
    await userEvent.click(button('New group'));
    await userEvent.click(button('Remove from group'));
    await userEvent.click(button('New group'));
    await userEvent.type(canvas.getByLabelText('Group name'),'Cell');
    await userEvent.click(button('Apply'));
    await userEvent.click(button('Mask selection'));
    await expect(button('Mask selection')).toHaveAttribute('aria-pressed','true');
    await userEvent.click(button('Mask selection'));
    await fireEvent.change(canvas.getByLabelText('Background colour'),{target:{value:'#f2f2ef'}});
    await userEvent.click(button('Hide background'));
    await userEvent.click(button('Show background'));
    await expect(canvas.getByLabelText('Background colour')).toHaveValue('#f2f2ef');
  },
};
export const Touch: Story = { parameters: { surface: { touch: true, className: 'w-[328px]' } } };
export const Dark: Story = { parameters: { surface: { theme: 'dark', className: 'w-72 border-l border-rule' } } };
