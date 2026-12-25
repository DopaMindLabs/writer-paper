import type { Meta, StoryObj } from '@storybook/react-vite';
import { asDrawn, Screen } from '@/app/storybook/screens/screen.fixture';

const meta = {
  title: 'Parts to build/Layers and elements',
  component: Screen,
  parameters: asDrawn('Drawn and approved, but not yet a React component. When one is built, move its story to Drawing app and delete it here.'),
} satisfies Meta<typeof Screen>;
export default meta;
type Story = StoryObj<typeof meta>;

export const LayersPanel: Story = {
  name: 'Layers panel', args: { screen: 'g-layers', part: 'aside' },
  parameters: { docs: { description: { story: 'Groups fold and have their own eye. The Background row holds the paper colour. New group, picture as layer and mask sit beside the controls already built.' } } },
};
export const LayerMenu: Story = {
  name: 'Layer menu', args: { screen: 'g-layers', part: '[role=menu]' },
  parameters: { docs: { description: { story: 'Opens from the dots on the chosen layer. O4 lets people reorder it or take items out.' } } },
};
export const SeveralLayers: Story = {
  name: 'Several layers chosen', args: { screen: 'y1-save-layers-as-an-element', part: 'aside' },
  parameters: { docs: { description: { story: 'Choosing more than one layer brings up Export and Save as element at the foot.' } } },
};
export const LayersPanelTouch: Story = {
  name: 'Layers panel, touch', args: { screen: 'r3-tablet-layers', part: 'aside' },
  parameters: { docs: { description: { story: 'The same panel with 44 px targets. Phones have no layers screen drawn yet. Use this panel in a sheet.' } } },
};
export const SaveElement: Story = {
  name: 'Save as element', args: { screen: 'y1-save-layers-as-an-element', part: '[role=dialog]' },
  parameters: { docs: { description: { story: 'Keep its layers is on, so an element can be split again later.' } } },
};
export const ExportLayers: Story = {
  name: 'Export chosen layers', args: { screen: 'y4-export-chosen-layers' },
  parameters: { docs: { description: { story: 'One picture for each layer, or all in one. File names come from layer names.' } } },
};
export const ElementsPanel: Story = {
  name: 'Elements panel', args: { screen: 'y2-elements-beside-the-canvas', part: 'aside' },
  parameters: { docs: { description: { story: 'Shares its place with Layers. Tap or drag an element onto the canvas.' } } },
};
export const ElementsSheet: Story = {
  name: 'Elements sheet, phone', args: { screen: 's18-phone-elements', part: '[role=dialog]' },
  parameters: { docs: { description: { story: 'The same list in a sheet.' } } },
};
export const ElementOptions: Story = {
  name: 'Options for a placed element', args: { screen: 'y2-elements-beside-the-canvas', part: '[aria-label="Element"]' },
  parameters: { docs: { description: { story: 'Takes the place of the select options while an element is chosen.' } } },
};
export const ElementsLibrary: Story = {
  name: 'Elements library', args: { screen: 'y3-elements-library', part: 'main' },
  parameters: { docs: { description: { story: 'Opens from the gallery side list. Collections filter the tiles.' } } },
};
export const ElementDetails: Story = {
  name: 'Element details', args: { screen: 'y3-elements-library', part: 'aside' },
  parameters: { docs: { description: { story: 'Shows the canvases that use an element, and places it on one.' } } },
};
