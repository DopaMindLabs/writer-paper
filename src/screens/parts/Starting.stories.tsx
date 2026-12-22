import type { Meta, StoryObj } from '@storybook/react-vite';
import { asDrawn, Screen } from '../screen.fixture';

const meta = {
  title: 'Parts to build/Starting',
  component: Screen,
  parameters: asDrawn('Drawn and approved, but not yet a React component. When one is built, move its story to Drawing app and delete it here.'),
} satisfies Meta<typeof Screen>;
export default meta;
type Story = StoryObj<typeof meta>;

export const FirstOpen: Story = {
  name: 'First open', args: { screen: 'x1-first-open-draw-straight-away' },
  parameters: { docs: { description: { story: 'Draw straight on the page. The words and buttons go with the first stroke.' } } },
};
export const StartStrip: Story = {
  name: 'Ways to start a canvas', args: { screen: 'x2-new-canvas-opens-with-a-squiggle', part: '[aria-label="Start with"]' },
  parameters: { docs: { description: { story: 'Adds Picture and Template to the strip already built.' } } },
};
export const Templates: Story = {
  name: 'Templates', args: { screen: 'x5-templates' },
  parameters: { docs: { description: { story: 'Lines sit on their own locked layer and stay out of exports.' } } },
};
export const WarmUp: Story = {
  name: 'Warm up', args: { screen: 'x4-warm-up' },
  parameters: { docs: { description: { story: 'One minute, one thing to draw. Nothing is saved unless Keep it is chosen.' } } },
};
export const FocusEnd: Story = {
  name: 'Focus, time is up', args: { screen: 'v3-focus-time-is-up', part: '[role=dialog]' },
  parameters: { docs: { description: { story: 'The note for next time appears when the canvas is opened again.' } } },
};
