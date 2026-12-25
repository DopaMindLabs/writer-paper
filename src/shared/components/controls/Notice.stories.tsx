import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { about, onSurface, touch } from '@/app/storybook/story.fixture';
import { Notice } from './Notice';

const meta = {
  title: 'Drawing app/Controls/Notice',
  component: Notice,
  decorators: [onSurface],
  parameters: about('Only failures and reversible deletions need a notice. Successful saves are silent.'),
  args: { message: "Couldn't save your last changes", action: { label: 'Try again', run: fn() } },
} satisfies Meta<typeof Notice>;
export default meta;
type Story = StoryObj<typeof meta>;

export const SaveFailed: Story = {
  play: async ({canvas, userEvent, args}) => {
    await expect(canvas.getByRole('alert')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', {name:'Try again'}));
    await expect(args.action?.run).toHaveBeenCalledOnce();
  },
};
export const SaveFailedTouch: Story = { parameters: touch };
export const Deleted: Story = {
  args: {message:'“Mug, scanned” deleted', undo:true, action:{label:'Undo',run:fn()}},
  play: async ({canvas}) => { await expect(canvas.getByRole('status')).toBeVisible(); },
};
export const ExportFailed: Story = { args: {message:'Not enough space to export', action:undefined} };
