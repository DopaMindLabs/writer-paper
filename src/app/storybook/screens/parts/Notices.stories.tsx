import type { Meta, StoryObj } from '@storybook/react-vite';
import { asDrawn, Screen } from '@/app/storybook/screens/screen.fixture';

const meta = {
  title: 'Parts to build/Notices',
  component: Screen,
  parameters: asDrawn('One notice for the whole app: what happened, then one button. It shows only when something needs a person. Saving by itself is silent.'),
} satisfies Meta<typeof Screen>;
export default meta;
type Story = StoryObj<typeof meta>;

export const SaveFailed: Story = {
  name: 'Not saved', args: { screen: 'a3-a-change-could-not-be-saved', part: '[role=alert]' },
  parameters: { docs: { description: { story: 'Sits in the middle of the top row and stays until a save works.' } } },
};
export const SaveFailedTouch: Story = {
  name: 'Not saved, tablet', args: { screen: 'r23-tablet-a-change-could-not-be-saved', part: '[role=alert]' },
  parameters: { docs: { description: { story: 'The same place, with a 44 px target.' } } },
};
export const SaveFailedPhone: Story = {
  name: 'Not saved, phone', args: { screen: 's22-phone-a-change-could-not-be-saved', part: '[role=alert]' },
  parameters: { docs: { description: { story: 'The top row is too narrow for it, so it gets a row of its own below.' } } },
};
export const Deleted: Story = {
  name: 'Deleted, with Undo', args: { screen: 'u4-canvas-deleted-with-a-way-back', part: '[role=status]' },
  parameters: { docs: { description: { story: 'No icon, because nothing went wrong.' } } },
};
export const ExportFailed: Story = {
  name: 'Export failed', args: { screen: 'n2-export-not-enough-space', part: '[role=alert]' },
  parameters: { docs: { description: { story: 'In a window, the notice sits at the left of the foot. The main button becomes Try again.' } } },
};
