import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { App } from './App';
import { notes, StoryPages, studio } from '@/app/storybook/storyPages.fixture';

const meta = {
  title: 'Sketchbook/App',
  component: App,
  parameters: {
    ...studio,
    docs: { description: {
      component: 'The web, desktop and mobile apps share this editor. Try drawing, renaming the canvas and opening another from the gallery. These examples keep edits in memory. Use the viewport menu to check the compact layout.',
    } },
  },
  render: () => <StoryPages/>,
} satisfies Meta<typeof App>;
export default meta;
type Story = StoryObj;

export const Desktop: Story = {};
export const Phone: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  render: () => <StoryPages initial={[notes]}/>,
};
export const RetrySave: Story = {
  render: () => {
    let attempts = 0;
    return <App initial={[notes]} store={{
      batch:async () => undefined,
      read: async () => [notes],
      save: async () => {
        if (++attempts === 1) throw new Error('Temporary storage error');
      },
    }}/>;
  },
  play: async ({canvas, userEvent}) => {
    await userEvent.type(canvas.getByRole('textbox', {name:'Canvas title'}), 's');
    await userEvent.tab();
    await userEvent.click(await canvas.findByRole('button', {name:'Try again'}));
    await expect(canvas.queryByRole('alert')).toBeNull();
  },
};
