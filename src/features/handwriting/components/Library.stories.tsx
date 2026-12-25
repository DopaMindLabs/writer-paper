import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Library } from './Library';
import { notes, StoryPages, studio } from '@/app/storybook/storyPages.fixture';

const meta = {
  title: 'Sketchbook/Library',
  component: Library,
  parameters: {
    ...studio,
    docs: { description: {
      component: 'Open Pages to create, import or select a page. Delete asks for confirmation and stays disabled for the last page. Import accepts Paper v1 or v2 JSON files up to 64 MB. Escape closes the dialog.',
    } },
  },
  render: () => <StoryPages/>,
} satisfies Meta<typeof Library>;
export default meta;
type Story = StoryObj;

export const Pages: Story = {
  play: async ({canvas, userEvent}) => {
    await userEvent.click(canvas.getByRole('button', {name: 'Pages'}));
    await expect(canvas.getByRole('dialog')).toBeVisible();
  },
};
export const ConfirmDeletion: Story = {
  play: async ({canvas, userEvent}) => {
    await userEvent.click(canvas.getByRole('button', {name: 'Pages'}));
    await userEvent.click(canvas.getByRole('button', {name: 'Delete Alpine study'}));
    await expect(canvas.getByRole('button', {name: 'Cancel'})).toBeVisible();
  },
};
export const LastPage: Story = {
  render: () => <StoryPages initial={[notes]}/>,
  play: async ({canvas, userEvent}) => {
    await userEvent.click(canvas.getByRole('button', {name: 'Pages'}));
    await expect(canvas.getByRole('button', {name: 'Delete Field notes'})).toBeDisabled();
  },
};
export const InvalidImport: Story = {
  play: async ({canvas, userEvent}) => {
    await userEvent.click(canvas.getByRole('button', {name: 'Pages'}));
    await userEvent.upload(canvas.getByLabelText('Import JSON'),
      new File(['{}'], 'invalid.json', { type: 'application/json' }));
    await expect(await canvas.findByRole('alert')).toHaveTextContent('valid Paper v1 or v2 JSON');
  },
};
