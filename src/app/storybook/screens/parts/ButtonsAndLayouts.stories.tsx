import type { Meta, StoryObj } from '@storybook/react-vite';
import { asDrawn, Screen } from '@/app/storybook/screens/screen.fixture';

const meta = {
  title: 'Parts to build/Buttons and layouts',
  component: Screen,
  parameters: asDrawn('Drawn and approved, but not yet a React component. When one is built, move its story to Drawing app and delete it here.'),
} satisfies Meta<typeof Screen>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Buttons: Story = {
  name: 'Change a bar', args: { screen: 'o2-settings-buttons' },
  parameters: { docs: { description: { story: 'Pick a bar or menu on the left, change it on the right. The small picture follows.' } } },
};
export const QuickMenuEditor: Story = {
  name: 'Change the quick menu', args: { screen: 'o3-settings-quick-menu' },
  parameters: { docs: { description: { story: 'Choose a spot, then the button that goes there.' } } },
};
export const LayerMenuEditor: Story = {
  name: 'Change the layer menu', args: { screen: 'o4-settings-layer-menu' },
  parameters: { docs: { description: { story: 'Items can be reordered, taken out and put back.' } } },
};
export const Layouts: Story = {
  name: 'Layouts', args: { screen: 'o7-settings-layouts' },
  parameters: { docs: { description: { story: 'Ready-made and saved layouts, with a picture of each.' } } },
};
export const LayoutsPhone: Story = {
  name: 'Layouts, phone', args: { screen: 's7-phone-layouts' },
  parameters: { docs: { description: { story: 'The same choices in two columns.' } } },
};
export const Arrange: Story = {
  name: 'Arrange buttons', args: { screen: 'o5-arrange-buttons' },
  parameters: { docs: { description: { story: 'Drag bars and buttons on the drawing screen itself. Dashed boxes show where a bar can go.' } } },
};
export const ArrangePhone: Story = {
  name: 'Arrange buttons, phone', args: { screen: 's6-phone-arrange-buttons' },
  parameters: { docs: { description: { story: 'A list in place of dragging around a small screen.' } } },
};
export const SizePanel: Story = {
  name: 'Size and opacity', args: { screen: 'a2-size-and-opacity', part: '[role=dialog]' },
  parameters: { docs: { description: { story: 'Opens from the button beside Colour. The stroke on top is the real brush, at the size and opacity being set.' } } },
};
export const SizePanelTouch: Story = {
  name: 'Size and opacity, touch', args: { screen: 'r19-tablet-size-and-opacity', part: '[role=dialog]' },
  parameters: { docs: { description: { story: 'The same panel with sliders that are 44 px tall. Takes the place of SizeBar.' } } },
};
export const ToolsWithSize: Story = {
  name: 'Tools with the size button', args: { screen: 'r1-tablet-drawing', part: '[role=toolbar]' },
  parameters: { docs: { description: { story: 'The size button shows a short stroke as thick as the brush.' } } },
};
export const MinimalTools: Story = {
  name: 'Minimal, tools', args: { screen: 'r20-tablet-minimal-layout', part: '[role=toolbar]' },
  parameters: { docs: { description: { story: 'Pen, Eraser, Colour and Undo. Nothing else sits on the canvas.' } } },
};
export const MinimalPen: Story = {
  name: 'Minimal, pen panel', args: { screen: 'r21-tablet-minimal-pen-pressed-again', part: '[role=dialog]' },
  parameters: { docs: { description: { story: 'Pressing the pen again opens this. It adds three pens to the size and opacity panel.' } } },
};
export const MinimalMore: Story = {
  name: 'Minimal, More menu', args: { screen: 'r22-tablet-minimal-more-menu', part: '[role=menu]' },
  parameters: { docs: { description: { story: 'Buttons a layout leaves out sit at the top of this menu, as icons.' } } },
};
