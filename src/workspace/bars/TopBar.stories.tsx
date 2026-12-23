import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { topActions } from './TopBar';
import { about, Held, onSurface } from '../story.fixture';
import { TopBar } from './TopBar';

const meta = {
  title: 'Drawing app/Bars/Top bar',
  component: TopBar,
  decorators: [onSurface],
  parameters: { ...about('Buttons keep the same order on every device. Phones keep Guides and More and move the rest into the More menu.'), layout: 'fullscreen', surface: { pad: false } },
  args: { title: 'Pyramidal cell', status: 'Saved', onBack: fn(), onAction: fn() },
} satisfies Meta<typeof TopBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Layers' }));
    await expect(args.onAction).toHaveBeenCalledWith('layers');
  },
};
export const Editable: Story = {
  render: args => <Held start={args.title}>{(title, set) => <TopBar {...args} title={title} onTitle={set}/>}</Held>,
  play: async ({canvas,userEvent}) => {
    const title = canvas.getByRole('textbox',{name:'Canvas title'});
    await userEvent.clear(title);
    await userEvent.type(title,'Ink study');
    await expect(title).toHaveValue('Ink study');
  },
};
export const LayersOpen: Story = { args: { open: 'layers' } };
export const NotSavedYet: Story = { args: { title: 'Untitled', status: undefined } };
export const SaveFailed: Story = { args: { status: 'Save failed' } };
export const Tablet: Story = { args: { show: topActions.tablet }, parameters: { surface: { pad: false, touch: true } } };
export const Phone: Story = {
  args: { show: topActions.phone },
  parameters: { surface: { pad: false, touch: true } },
  decorators: [(Story) => <div className="w-[390px]"><Story /></div>],
};
export const Dark: Story = { parameters: { surface: { pad: false, theme: 'dark' } } };
