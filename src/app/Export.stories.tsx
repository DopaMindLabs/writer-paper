import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Export } from './Export';
import { StoryPages, studio } from './storyPages';

const meta = {
  title: 'Sketchbook/Export',
  component: Export,
  parameters: {
    ...studio,
    docs: { description: {
      component: 'PNG produces an image and SVG keeps paths scalable. Both include paper guides. JSON preserves editable handwriting. Choosing a format downloads a file here and opens the share sheet on native mobile.',
    } },
  },
  render: () => <StoryPages/>,
} satisfies Meta<typeof Export>;
export default meta;

export const Formats: StoryObj = {
  play: async ({canvas, userEvent}) => {
    await userEvent.click(canvas.getByRole('button', {name: 'Export'}));
    await expect(canvas.getByRole('dialog', {name: 'Export page'})).toBeVisible();
  },
};
