import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { newCanvas } from '@dopamindlabs/writer-paper/drawing';
import { Export } from './Export';
import { StoryPages, studio, study } from '@/app/storybook/storyPages.fixture';

const meta = {
  title: 'Sketchbook/Export',
  component: Export,
  parameters: {
    ...studio,
    docs: { description: {
      component: 'PNG produces an image. SVG keeps handwriting paths scalable and embeds layered drawings as images. Handwriting includes guides. Drawings follow the Show in exports preference. JSON preserves editable pages and drawings. Choosing a format downloads a file here and opens the share sheet on native mobile.',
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

export const DrawingFormats: StoryObj = {
  render: () => <div className="studio"><Export item={{...study, paper: newCanvas()}}/></div>,
  play: async ({canvas, userEvent}) => {
    await userEvent.click(canvas.getByRole('button',{name:'Export'}));
    await expect(canvas.getByText('Embedded image')).toBeVisible();
  },
};
