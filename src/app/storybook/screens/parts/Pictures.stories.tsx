import type { Meta, StoryObj } from '@storybook/react-vite';
import { asDrawn, Screen } from '@/app/storybook/screens/screen.fixture';

const meta = {
  title: 'Parts to build/Pictures',
  component: Screen,
  parameters: asDrawn('Drawn and approved, but not yet a React component. When one is built, move its story to Drawing app and delete it here.'),
} satisfies Meta<typeof Screen>;
export default meta;
type Story = StoryObj<typeof meta>;

export const AddPicture: Story = {
  name: 'Add picture', args: { screen: 't1-add-picture' },
  parameters: { docs: { description: { story: 'The choice between Trace, Annotate and Just add it sets sensible defaults, which can be changed below it.' } } },
};
export const PictureOptions: Story = {
  name: 'Picture options', args: { screen: 't2-trace-over-a-picture', part: '[aria-label="Picture options"]' },
  parameters: { docs: { description: { story: 'Shown while a traced picture is on the canvas.' } } },
};
export const PictureOptionsPhone: Story = {
  name: 'Picture options, phone', args: { screen: 's9-phone-trace', part: '[aria-label="Picture options"]' },
  parameters: { docs: { description: { story: 'The same options in a full-width row.' } } },
};
export const Annotations: Story = {
  name: 'Annotations on a picture', args: { screen: 't3-annotate-a-picture', part: 'main > div:first-child' },
  parameters: { docs: { description: { story: 'Labels, numbers, lines, a box and a scale bar.' } } },
};
export const HandAnnotations: Story = {
  name: 'Annotations by hand', args: { screen: 't4-annotate-by-hand', part: 'main > div:first-child' },
  parameters: { docs: { description: { story: 'Handwriting stays as drawn. Nothing is recognised or tidied.' } } },
};
export const AnnotateOptions: Story = {
  name: 'Annotate options', args: { screen: 't4-annotate-by-hand', part: '[aria-label="Annotate options"]' },
  parameters: { docs: { description: { story: 'Number shows the next number it will place.' } } },
};
export const ScanSketch: Story = {
  name: 'Scan a sketch', args: { screen: 's4-phone-scan-a-sketch' },
  parameters: { docs: { description: { story: 'Drag the corners to the edges of the page, then scan.' } } },
};
export const TimeLapse: Story = {
  name: 'Time-lapse', args: { screen: 's5-phone-time-lapse' },
  parameters: { docs: { description: { story: 'Recorded on the device while drawing. It can be turned off.' } } },
};
