import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, fn } from 'storybook/test';
import { Action } from './Action';
import { Window } from './Window';
import { about, Held, onSurface, touch } from '@/app/storybook/story.fixture';
import { Modal } from './Modal';

const meta = {
  title: 'Drawing app/Controls/Modal',
  component: Modal,
  decorators: [onSurface],
  parameters: { ...about('Holds a window over the drawing, or a sheet that rises from the bottom on phones. Escape or a press outside closes it.') },
  args: { label: 'Paper', onClose: fn(), children: 'Choose the paper under your drawing.' },
  render: (args) => (
    <Held start={false}>{(open, set) => <>
      <Action onClick={() => { set(true); }}>Open</Action>
      {open && (
        <Modal {...args} onClose={() => { set(false); }}>
          <Window title="Paper" onClose={() => { set(false); }}><p className="p-6">{args.children}</p></Window>
        </Modal>
      )}
    </>}</Held>
  ),
} satisfies Meta<typeof Modal>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Centre: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open' }));
    await expect(canvas.getByRole('dialog', { name: 'Paper' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Close' }));
    await expect(canvas.queryByRole('dialog')).toBeNull();
  },
};
export const Sheet: Story = {
  args: { sheet: true },
  parameters: touch,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open' }));
    await fireEvent.click(canvas.getByRole('dialog'));
    await expect(canvas.getByRole('dialog')).toBeVisible();
    await fireEvent.pointerDown(canvas.getByRole('dialog'));
    await fireEvent.click(canvas.getByRole('dialog'));
    await expect(canvas.queryByRole('dialog')).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Open' }));
    await fireEvent(canvas.getByRole('dialog'), new Event('cancel', { cancelable: true }));
    await expect(canvas.queryByRole('dialog')).toBeNull();
  },
};

export const Docked: Story = {
  args: {dock:true},
  play: async ({ canvas, userEvent }) => {
    const open = canvas.getByRole('button', {name:'Open'});
    await userEvent.click(open);
    await expect(canvas.getByRole('dialog')).toHaveAttribute('data-dock');
    await userEvent.keyboard('{Escape}');
    await expect(open).toHaveFocus();
    await userEvent.click(open);
    await fireEvent.pointerDown(open.ownerDocument.body);
    await expect(canvas.queryByRole('dialog')).toBeNull();
  },
};
