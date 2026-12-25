import type { Meta, StoryObj } from '@storybook/react-vite';
import { asDrawn, Screen } from '@/app/storybook/screens/screen.fixture';

const meta = {
  title: 'Parts to build/Selection and guides',
  component: Screen,
  parameters: asDrawn('Drawn and approved, but not yet a React component. When one is built, move its story to Drawing app and delete it here.'),
} satisfies Meta<typeof Screen>;
export default meta;
type Story = StoryObj<typeof meta>;

export const ToolOptions: Story = {
  name: 'Options for each tool', args: { screen: 'm-options-for-each-tool' },
  parameters: { docs: { description: { story: 'The full set. Point by point, Line by points, Keep square, Distort, Fill a drawn area and Turn into drawing are not in the bars already built.' } } },
};
export const SelectionHandles: Story = {
  name: 'Selection handles', args: { screen: 'i-select-and-transform', part: 'main > div:first-child' },
  parameters: { docs: { description: { story: 'Drag a corner to resize, the round handle to turn.' } } },
};
export const PerspectiveGuide: Story = {
  name: 'Perspective guide', args: { screen: 'k-perspective-and-rulers', part: 'main' },
  parameters: { docs: { description: { story: 'Vanishing points can sit outside the canvas.' } } },
};
export const PerspectiveOptions: Story = {
  name: 'Perspective options', args: { screen: 'k-perspective-and-rulers', part: '[aria-label="Perspective grid"]' },
  parameters: { docs: { description: { story: 'Snap, lock, hide, density and strength.' } } },
};
export const SymmetryGuide: Story = {
  name: 'Symmetry guide', args: { screen: 'j-symmetry', part: 'main > div:first-child' },
  parameters: { docs: { description: { story: 'Lines show each sector. They never export.' } } },
};
export const SymmetryOptions: Story = {
  name: 'Symmetry options', args: { screen: 'j-symmetry', part: '[aria-label="Symmetry"]' },
  parameters: { docs: { description: { story: 'Mirror modes, number of sectors, lock and hide.' } } },
};
export const Timeline: Story = {
  name: 'Flipbook timeline', args: { screen: 'l-flipbook', part: '[aria-label="Timeline"]' },
  parameters: { docs: { description: { story: 'Adds rows for layers and importing pictures as frames to the strip already built.' } } },
};
