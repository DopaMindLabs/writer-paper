import type { Meta, StoryObj } from '@storybook/react-vite';
import { asDrawn, Screen } from '../screen.fixture';

const meta = {
  title: 'Parts to build/Buttons and layouts',
  component: Screen,
  parameters: asDrawn('Drawn and approved, but not yet a React component. When one is built, move its story to Drawing app and delete it here.'),
} satisfies Meta<typeof Screen>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Buttons: Story = {
  name: 'Change a bar', args: { screen: 'o2-preferences-buttons' },
  parameters: { docs: { description: { story: 'Pick a bar or menu on the left, change it on the right. The small picture follows.' } } },
};
export const QuickMenuEditor: Story = {
  name: 'Change the quick menu', args: { screen: 'o3-preferences-quick-menu' },
  parameters: { docs: { description: { story: 'Choose a spot, then the button that goes there.' } } },
};
export const LayerMenuEditor: Story = {
  name: 'Change the layer menu', args: { screen: 'o4-preferences-layer-menu' },
  parameters: { docs: { description: { story: 'Items can be reordered, taken out and put back.' } } },
};
export const Layouts: Story = {
  name: 'Layouts', args: { screen: 'o7-layouts' },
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
